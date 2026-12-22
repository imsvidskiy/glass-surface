import type { Size } from "./geometry";
import { getColumns, getRows, type GridLine } from "./grid";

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
  squares: Float32Array,
  { boundaries, values, vertices }: LineBuffers,
  { length, offset, stride }: GridLine,
): void {
  let hull = 0;

  values[0] = squares[offset];

  vertices[0] = 0;

  boundaries[0] = -UNREACHED;
  boundaries[1] = UNREACHED;

  for (let position = 1; position < length; position += 1) {
    values[position] = squares[offset + position * stride];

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

    squares[offset + position * stride] = delta * delta + values[vertices[hull]];
  }
}

export function transformSquaredDistances(squares: Float32Array, grid: Size): void {
  const length = Math.max(grid.width, grid.height);

  const buffers: LineBuffers = {
    boundaries: new Float64Array(length + 1),
    values: new Float32Array(length),
    vertices: new Int32Array(length),
  };

  for (const line of [...getColumns(grid), ...getRows(grid)]) {
    transformLine(squares, buffers, line);
  }
}
