import type { GridLine } from "./geometry";

type LineBuffers = {
  boundaries: Float64Array;
  values: Float32Array;
  vertices: Int32Array;
};

export const UNREACHED = 1e20;

function findIntersection(values: Float32Array, vertex: number, position: number): number {
  const rise = values[position] + position * position - (values[vertex] + vertex * vertex);

  return rise / (2 * position - 2 * vertex);
}

function transformLine(
  grid: Float32Array,
  { boundaries, values, vertices }: LineBuffers,
  { length, offset, stride }: GridLine,
): void {
  let hull = 0;

  values[0] = grid[offset];

  vertices[0] = 0;

  boundaries[0] = -UNREACHED;
  boundaries[1] = UNREACHED;

  for (let position = 1; position < length; position += 1) {
    values[position] = grid[offset + position * stride];

    let boundary = findIntersection(values, vertices[hull], position);

    while (boundary <= boundaries[hull]) {
      hull -= 1;

      boundary = findIntersection(values, vertices[hull], position);
    }

    hull += 1;

    vertices[hull] = position;

    boundaries[hull] = boundary;
    boundaries[hull + 1] = UNREACHED;
  }

  hull = 0;

  for (let position = 0; position < length; position += 1) {
    while (boundaries[hull + 1] < position) {
      hull += 1;
    }

    const delta = position - vertices[hull];

    grid[offset + position * stride] = delta * delta + values[vertices[hull]];
  }
}

export function transformSquaredDistances(grid: Float32Array, columns: number, rows: number): void {
  const length = Math.max(columns, rows);

  const buffers: LineBuffers = {
    boundaries: new Float64Array(length + 1),
    values: new Float32Array(length),
    vertices: new Int32Array(length),
  };

  for (let column = 0; column < columns; column += 1) {
    transformLine(grid, buffers, {
      length: rows,
      offset: column,
      stride: columns,
    });
  }

  for (let row = 0; row < rows; row += 1) {
    transformLine(grid, buffers, {
      length: columns,
      offset: row * columns,
      stride: 1,
    });
  }
}
