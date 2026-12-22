import type { Size } from "./geometry";

export type GridLine = {
  length: number;
  offset: number;
  stride: number;
};

export function getRows({ height, width }: Size): GridLine[] {
  return Array.from(
    {
      length: height,
    },

    (_, row) => ({
      length: width,
      offset: row * width,
      stride: 1,
    }),
  );
}

export function getColumns({ height, width }: Size): GridLine[] {
  return Array.from(
    {
      length: width,
    },

    (_, column) => ({
      length: height,
      offset: column,
      stride: width,
    }),
  );
}
