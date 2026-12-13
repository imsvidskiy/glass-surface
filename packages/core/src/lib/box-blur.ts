import type { GridLine } from "./geometry";

type BlurLine = GridLine & {
  radius: number;
};

const PASSES = 3;

function blurLine(source: Float32Array, target: Float32Array, { length, offset, radius, stride }: BlurLine): void {
  const weight = 1 / (2 * radius + 1);

  const last = length - 1;

  const end = Math.min(radius, last);

  let sum = source[offset] * (radius + 1);

  for (let index = 1; index <= end; index += 1) {
    sum += source[offset + index * stride];
  }

  sum += source[offset + last * stride] * (radius - end);

  for (let index = 0; index < length; index += 1) {
    const entering = Math.min(last, index + radius + 1);
    const leaving = Math.max(0, index - radius);

    target[offset + index * stride] = sum * weight;

    sum += source[offset + entering * stride] - source[offset + leaving * stride];
  }
}

export function blurGrid(grid: Float32Array, columns: number, rows: number, radius: number): void {
  const buffer = new Float32Array(grid.length);

  for (let pass = 0; pass < PASSES; pass += 1) {
    for (let row = 0; row < rows; row += 1) {
      blurLine(grid, buffer, {
        length: columns,
        offset: row * columns,
        radius,
        stride: 1,
      });
    }

    for (let column = 0; column < columns; column += 1) {
      blurLine(buffer, grid, {
        length: rows,
        offset: column,
        radius,
        stride: columns,
      });
    }
  }
}
