export type Size = {
  height: number;
  width: number;
};

export type Rectangle = Size & {
  x: number;
  y: number;
};

export type GridLine = {
  length: number;
  offset: number;
  stride: number;
};

export const EMPTY_SIZE: Size = {
  height: 0,
  width: 0,
};

export function isEmptySize({ height, width }: Size): boolean {
  return width * height === 0;
}

export function haveSameSize(left: Size, right: Size): boolean {
  if (left.width !== right.width) {
    return false;
  }

  return left.height === right.height;
}

export function scaleSize({ height, width }: Size, scale: number): Size {
  return {
    height: Math.max(1, Math.round(height * scale)),
    width: Math.max(1, Math.round(width * scale)),
  };
}

export function parseLength(value: string, basis: number, fallback = 0): number {
  const length = Number.parseFloat(value);

  if (!Number.isFinite(length)) {
    return fallback;
  }

  if (value.endsWith("%")) {
    return (length / 100) * basis;
  }

  return length;
}

export function measureElement(element: HTMLElement): Size {
  return {
    height: element.offsetHeight,
    width: element.offsetWidth,
  };
}

export function measureCornerRadius(element: HTMLElement): number {
  const [horizontal] = getComputedStyle(element).borderTopLeftRadius.split(" ");

  return parseLength(horizontal, element.offsetWidth);
}
