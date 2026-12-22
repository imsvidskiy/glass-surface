import { expect, test } from "bun:test";
import { haveSameValues } from "../../src/lib/equality";

test("haveSameValues compares the values of every key", () => {
  const size = {
    height: 80,
    width: 200,
  };

  expect(
    haveSameValues(size, {
      height: 80,
      width: 200,
    }),
  ).toBe(true);

  expect(
    haveSameValues(size, {
      height: 81,
      width: 200,
    }),
  ).toBe(false);
});

test("haveSameValues compares references, not contents", () => {
  const first = {
    size: {
      height: 80,
    },
  };

  const second = {
    size: {
      height: 80,
    },
  };

  expect(haveSameValues(first, second)).toBe(false);
  expect(haveSameValues(first, first)).toBe(true);
});

test("haveSameValues distinguishes missing keys from undefined values in either order", () => {
  const size: Record<string, number> = {
    height: 80,
  };

  const wider = {
    ...size,
    width: 200,
  };

  const blank: Record<string, undefined> = {
    width: undefined,
  };

  expect(haveSameValues(size, wider)).toBe(false);
  expect(haveSameValues(wider, size)).toBe(false);
  expect(haveSameValues(blank, {})).toBe(false);
  expect(haveSameValues({}, blank)).toBe(false);
});
