import { expect, test } from "bun:test";
import { haveSameSize, isEmptySize, parseLength, scaleSize } from "../../src/lib/geometry";

test("isEmptySize is true when a side is zero", () => {
  expect(
    isEmptySize({
      height: 0,
      width: 120,
    }),
  ).toBe(true);

  expect(
    isEmptySize({
      height: 80,
      width: 120,
    }),
  ).toBe(false);
});

test("haveSameSize compares only dimensions, including inherited DOM properties", () => {
  const size = {
    height: 80,
    width: 120,
  };

  const element = Object.create(size);

  expect(haveSameSize(size, element)).toBe(true);

  element.width = 0;

  expect(haveSameSize(size, element)).toBe(false);
});

test("scaleSize rounds to whole pixels", () => {
  const size = scaleSize(
    {
      height: 81,
      width: 201,
    },

    1.5,
  );

  expect(size).toEqual({
    height: 122,
    width: 302,
  });
});

test("scaleSize never returns an empty size", () => {
  const size = scaleSize(
    {
      height: 2,
      width: 300,
    },

    0.1,
  );

  expect(size).toEqual({
    height: 1,
    width: 30,
  });
});

test("scaleSize keeps both sides above a given minimum", () => {
  const size = scaleSize(
    {
      height: 1,
      width: 300,
    },

    0.1,
    2,
  );

  expect(size).toEqual({
    height: 2,
    width: 30,
  });
});

test("parseLength reads a length in pixels", () => {
  expect(parseLength("16px", 200)).toBe(16);
  expect(parseLength("0px", 200)).toBe(0);
  expect(parseLength("3.35544e+07px", 200)).toBe(33_554_400);
});

test("parseLength resolves a percentage against the basis", () => {
  expect(parseLength("50%", 200)).toBe(100);
  expect(parseLength("12.5%", 80)).toBe(10);
});

test("parseLength returns zero for a value it can't read", () => {
  expect(parseLength("", 200)).toBe(0);
  expect(parseLength("calc(50% + 4px)", 200)).toBe(0);
});
