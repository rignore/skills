const DEFAULT_GRID = Object.freeze({
  slideWidth: 1280,
  slideHeight: 720,
  left: 80,
  right: 1200,
  gutter: 32,
  unit: 8,
});

export function createColumnPreset(count, options = {}) {
  if (![2, 3, 4].includes(count)) {
    throw new Error(`Column count must be 2, 3, or 4. Received: ${count}`);
  }

  const config = { ...DEFAULT_GRID, ...options };
  const contentWidth = config.right - config.left;
  const columnWidth = (contentWidth - config.gutter * (count - 1)) / count;
  if (!Number.isInteger(columnWidth) || columnWidth % config.unit !== 0) {
    throw new Error(
      `Column width ${columnWidth} must be an integer multiple of ${config.unit}.`,
    );
  }

  const columns = Array.from({ length: count }, (_, index) => {
    const left = config.left + index * (columnWidth + config.gutter);
    return Object.freeze({
      index: index + 1,
      left,
      right: left + columnWidth,
      width: columnWidth,
    });
  });
  const gutters = columns.slice(0, -1).map((column, index) => Object.freeze({
    index: index + 1,
    left: column.right,
    right: columns[index + 1].left,
    width: config.gutter,
  }));

  return Object.freeze({
    name: `${count}-col`,
    ...config,
    contentWidth,
    columnWidth,
    columns: Object.freeze(columns),
    gutters: Object.freeze(gutters),
    verticalGuides: Object.freeze([
      config.left,
      ...columns.flatMap((column, index) => (
        index < columns.length - 1 ? [column.right, columns[index + 1].left] : [column.right]
      )),
    ]),
  });
}

export const GRID_PRESETS = Object.freeze({
  "2-col": createColumnPreset(2),
  "3-col": createColumnPreset(3),
  "4-col": createColumnPreset(4),
});

export function spanColumns(preset, startColumn, endColumn = startColumn) {
  const start = preset.columns[startColumn - 1];
  const end = preset.columns[endColumn - 1];
  if (!start || !end || startColumn > endColumn) {
    throw new Error(`Invalid span ${startColumn}..${endColumn} for ${preset.name}.`);
  }
  return Object.freeze({
    left: start.left,
    right: end.right,
    width: end.right - start.left,
  });
}
