import type { Size } from "./geometry";
import { getColumns, getRows, type GridLine } from "./grid";

const PASSES = 3;

function readExtended(source: Float32Array, { length, offset, stride }: GridLine, index: number): number {
  const last = length - 1;

  if (index < 0) {
    return 2 * source[offset] - source[offset + Math.min(-index, last) * stride];
  }

  if (index > last) {
    return 2 * source[offset + last * stride] - source[offset + Math.max(0, 2 * last - index) * stride];
  }

  return source[offset + index * stride];
}

function blurLine(source: Float32Array, target: Float32Array, line: GridLine, radius: number): void {
  const weight = 1 / (2 * radius + 1);

  let sum = 0;

  for (let index = -radius; index <= radius; index += 1) {
    sum += readExtended(source, line, index);
  }

  for (let index = 0; index < line.length; index += 1) {
    target[line.offset + index * line.stride] = sum * weight;

    sum += readExtended(source, line, index + radius + 1) - readExtended(source, line, index - radius);
  }
}

export function blurGrid(values: Float32Array, grid: Size, radius: number): void {
  if (radius === 0) {
    return;
  }

  const buffer = new Float32Array(values.length);

  const rows = getRows(grid);
  const columns = getColumns(grid);

  for (let pass = 0; pass < PASSES; pass += 1) {
    for (const row of rows) {
      blurLine(values, buffer, row, radius);
    }

    for (const column of columns) {
      blurLine(buffer, values, column, radius);
    }
  }
}
