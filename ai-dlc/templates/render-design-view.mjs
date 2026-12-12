#!/usr/bin/env node
// render-design-view.mjs — design-view.md를 같은 폴더의 단일 HTML로 렌더한다.
// 사용: node templates/render-design-view.mjs aidlc-docs/construction/wave-2/design-view.md
// 외부 패키지 없음. Markdown은 최소 구현(제목·단락·목록·표·인용·코드 블록·mermaid 블록·인라인 강조/코드/링크).
// Mermaid는 브라우저에서 CDN 스크립트로 그린다.

import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';

const MERMAID_SRC = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js';

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inline(text) {
  // 인라인 코드를 먼저 떼어 두고 나머지를 변환한다.
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = escapeHtml(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/&lt;br\s*\/?&gt;/g, '<br>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
  return s;
}

function slugify(text) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
}

function splitRow(line) {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
}

const isTableSep = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
const listRe = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 코드 블록 (mermaid 포함)
    const fence = line.match(/^\s*(```+|~~~+)\s*([\w-]*)\s*$/);
    if (fence) {
      const marker = fence[1];
      const lang = fence[2].toLowerCase();
      const body = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) {
        body.push(lines[i]);
        i += 1;
      }
      i += 1; // 닫는 펜스
      const code = body.join('\n');
      if (lang === 'mermaid') {
        out.push(`<div class="diagram"><pre class="mermaid">${escapeHtml(code)}</pre></div>`);
      } else {
        out.push(`<pre><code${lang ? ` class="language-${lang}"` : ''}>${escapeHtml(code)}</code></pre>`);
      }
      continue;
    }

    // 빈 줄
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // 제목
    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) {
      const level = h[1].length;
      const id = slugify(h[2]);
      if (level <= 3) toc.push({ level, id, text: h[2] });
      out.push(`<h${level} id="${escapeHtml(id)}">${inline(h[2])}</h${level}>`);
      i += 1;
      continue;
    }

    // 수평선
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // 표
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${head.map((_, k) => `<td>${inline(r[k] ?? '')}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      out.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // 인용
    if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${renderMarkdown(body.join('\n')).html}</blockquote>`);
      continue;
    }

    // 목록 (들여쓰기로 중첩)
    if (listRe.test(line)) {
      const stack = []; // {indent, tag}
      let html = '';
      while (i < lines.length) {
        const m = lines[i].match(listRe);
        if (!m) {
          // 목록 항목의 이어지는 줄
          if (lines[i].trim() && /^\s+/.test(lines[i]) && stack.length) {
            html += ' ' + inline(lines[i].trim());
            i += 1;
            continue;
          }
          break;
        }
        const indent = m[1].length;
        const tag = /\d/.test(m[2]) ? 'ol' : 'ul';
        if (!stack.length || indent > stack[stack.length - 1].indent) {
          html += `<${tag}>`;
          stack.push({ indent, tag });
        } else {
          while (stack.length > 1 && indent < stack[stack.length - 1].indent) {
            html += `</li></${stack.pop().tag}>`;
          }
          html += '</li>';
        }
        html += `<li>${inline(m[3])}`;
        i += 1;
      }
      while (stack.length) html += `</li></${stack.pop().tag}>`;
      out.push(html);
      continue;
    }

    // 단락
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s/.test(lines[i]) &&
      !/^\s*(```|~~~)/.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !listRe.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }

  return { html: out.join('\n'), toc };
}

function page(title, body, toc) {
  const nav = toc
    .filter((t) => t.level >= 2)
    .map((t) => `<li class="l${t.level}"><a href="#${escapeHtml(t.id)}">${inline(t.text)}</a></li>`)
    .join('');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root { --bg:#ffffff; --fg:#1f2328; --muted:#59636e; --line:#d1d9e0; --soft:#f6f8fa; --accent:#0969da; }
@media (prefers-color-scheme: dark) {
  :root { --bg:#0d1117; --fg:#e6edf3; --muted:#9198a1; --line:#3d444d; --soft:#151b23; --accent:#4493f8; }
}
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--fg); font:16px/1.65 -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Segoe UI", sans-serif; }
.layout { display:grid; grid-template-columns: 260px minmax(0, 1fr); max-width:1280px; margin:0 auto; }
nav { position:sticky; top:0; align-self:start; max-height:100vh; overflow:auto; padding:24px 16px; border-right:1px solid var(--line); font-size:14px; }
nav ul { list-style:none; margin:0; padding:0; }
nav li.l3 { padding-left:12px; }
nav a { color:var(--muted); text-decoration:none; display:block; padding:2px 0; }
nav a:hover { color:var(--accent); }
main { padding:32px 40px 80px; min-width:0; }
h1 { font-size:28px; margin:0 0 16px; }
h2 { font-size:22px; margin:40px 0 12px; padding-bottom:6px; border-bottom:1px solid var(--line); }
h3 { font-size:17px; margin:24px 0 8px; }
a { color:var(--accent); }
code { background:var(--soft); padding:1px 5px; border-radius:4px; font-size:0.9em; }
pre { background:var(--soft); padding:12px 16px; border-radius:6px; overflow:auto; }
pre code { background:none; padding:0; }
blockquote { margin:12px 0; padding:4px 16px; border-left:4px solid var(--line); color:var(--muted); }
.table-wrap { overflow-x:auto; margin:12px 0; }
table { border-collapse:collapse; width:100%; font-size:14px; }
th, td { border:1px solid var(--line); padding:6px 10px; text-align:left; vertical-align:top; }
th { background:var(--soft); }
.diagram { margin:12px 0; padding:12px; border:1px solid var(--line); border-radius:6px; overflow-x:auto; background:var(--bg); }
pre.mermaid { background:none; padding:0; text-align:center; }
@media (max-width: 860px) {
  .layout { display:block; }
  nav { position:static; max-height:none; border-right:none; border-bottom:1px solid var(--line); }
  main { padding:20px 16px 60px; }
}
</style>
</head>
<body>
<div class="layout">
<nav><ul>${nav}</ul></nav>
<main>
${body}
</main>
</div>
<script src="${MERMAID_SRC}"></script>
<script>
  if (window.mermaid) {
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    window.mermaid.initialize({ startOnLoad: true, theme: dark ? 'dark' : 'default', securityLevel: 'strict' });
  }
</script>
</body>
</html>
`;
}

function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('사용법: node render-design-view.mjs <design-view.md 경로>');
    process.exit(2);
  }
  const src = resolve(input);
  const md = readFileSync(src, 'utf8');
  const { html, toc } = renderMarkdown(md);
  const firstH1 = md.match(/^#\s+(.+)$/m);
  const title = firstH1 ? firstH1[1].trim() : basename(src, extname(src));
  const outPath = join(dirname(src), `${basename(src, extname(src))}.html`);
  writeFileSync(outPath, page(title, html, toc), 'utf8');
  console.log(outPath);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('render-design-view.mjs')) {
  main();
}
