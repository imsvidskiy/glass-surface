import { expect, test } from "bun:test";
import { defaultOptions, resolveOptions } from "../src/options";

test("resolveOptions returns the defaults for an empty input", () => {
  expect(resolveOptions({})).toEqual(defaultOptions);
});

test("resolveOptions keeps the given options", () => {
  const options = resolveOptions({
    borderRadius: 32,
    shape: "/star.svg",
  });

  expect(options.borderRadius).toBe(32);
  expect(options.shape).toBe("/star.svg");
  expect(options.blur).toBe(defaultOptions.blur);
});

test("resolveOptions keeps an inherited radius", () => {
  const options = resolveOptions({
    borderRadius: "inherit",
  });

  expect(options.borderRadius).toBe("inherit");
});

test("resolveOptions treats undefined as not given", () => {
  const options = resolveOptions({
    blur: undefined,
  });

  expect(options.blur).toBe(defaultOptions.blur);
});

test("resolveOptions keeps null", () => {
  const options = resolveOptions({
    backdrop: null,
    shape: null,
  });

  expect(options.backdrop).toBeNull();
  expect(options.shape).toBeNull();
});

test("resolveOptions copies only supported keys and preserves falsy values", () => {
  const input = {
    blur: 0,
    extra: "ignored",
    refraction: false,
  };

  const options = resolveOptions(input);

  expect(options).toEqual({
    ...defaultOptions,
    blur: 0,
    refraction: false,
  });
});
