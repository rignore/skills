// 테마 글꼴 파일이 있으면 FontFace 로 불러오고, 로드가 끝날 때까지 프레임 캡처를 막는다.
import { useEffect, useState, type ReactNode } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import theme from './theme.json';
let loaded: Promise<void> | null = null;
export function FontGate({ children }: { children: ReactNode }) {
  const [handle] = useState(() => delayRender('글꼴 로딩'));
  useEffect(() => {
    if (!theme.font.file) { continueRender(handle); return; }
    loaded ??= new FontFace(theme.font.family, `url(${staticFile(theme.font.file)})`, { weight: '100 900' })
      .load().then((ff) => { document.fonts.add(ff); });
    loaded.catch(() => {}).finally(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
}
