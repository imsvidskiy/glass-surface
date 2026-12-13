import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { Window } from "happy-dom";
import { createGlassSurfaceController } from "../../src/surface/controller";
import { createGlassSurface } from "../../src/surface/mount";
import { stubGlobals } from "../globals";

let restore: () => void;

beforeEach(() => {
  const window = new Window();

  restore = stubGlobals({
    CSS: {
      supports: () => false,
    },

    MutationObserver: window.MutationObserver,
    ResizeObserver: window.ResizeObserver,
    document: window.document,
    matchMedia: window.matchMedia.bind(window),
  });
});

afterEach(() => {
  restore();
});

test("update merges options and resets an explicit undefined to its default", () => {
  const element = document.createElement("div");

  const surface = createGlassSurface(element, {
    backgroundOpacity: 0.4,
    borderRadius: 12,
  });

  surface.update({
    borderRadius: undefined,
    saturation: 1.5,
  });

  expect(element.style.getPropertyValue("--glass-frost")).toBe("0.4");
  expect(element.style.getPropertyValue("--glass-radius")).toBe("20px");
  expect(element.style.getPropertyValue("--glass-saturation")).toBe("1.5");
});

test("an option change leaves unrelated DOM attributes alone", () => {
  const element = document.createElement("div");

  const surface = createGlassSurface(element);

  const observer = new MutationObserver(() => {});

  observer.observe(element, {
    attributes: true,
  });

  surface.update({
    distortionScale: -90,
  });

  expect(observer.takeRecords()).toHaveLength(0);
});

test("destroy preserves host classes, inline priorities and child identity", () => {
  const element = document.createElement("div");
  const button = document.createElement("button");
  const sibling = document.createTextNode("New");

  element.className = "panel glass-surface";

  element.style.setProperty("--glass-radius", "42px", "important");

  element.append(button);

  const surface = createGlassSurface(element);

  element.append(sibling);

  surface.destroy();

  expect(element.className).toBe("panel glass-surface");
  expect(element.style.getPropertyValue("--glass-radius")).toBe("42px");
  expect(element.style.getPropertyPriority("--glass-radius")).toBe("important");
  expect(element.style.getPropertyValue("--glass-filter")).toBe("");
  expect(element.childNodes).toHaveLength(2);
  expect(element.firstChild).toBe(button);
  expect(element.lastChild).toBe(sibling);
});

test("repeated cleanup and late updates leave the restored element intact", () => {
  const element = document.createElement("div");

  element.append("Keep");

  const surface = createGlassSurface(element);

  surface.destroy();

  surface.update({
    shape: "/star.svg",
  });

  surface.destroy();

  expect(element.textContent).toBe("Keep");
  expect(element.classList.length).toBe(0);
});

test("a stale cleanup cannot disconnect a newer mount on the same element", () => {
  const element = document.createElement("div");

  const controller = createGlassSurfaceController();

  const unmount = controller.mount(element);
  const cleanup = controller.mount(element);

  unmount();

  controller.setOptions({
    borderRadius: 35,
  });

  expect(controller.getState().radius).toBe(35);

  cleanup();
});

test("option changes notify once and subscribers can unsubscribe", () => {
  const listener = mock(() => {});

  const controller = createGlassSurfaceController();

  const unsubscribe = controller.subscribe(listener);

  controller.setOptions({
    saturation: 0,
  });

  controller.setOptions({
    saturation: 0,
  });

  unsubscribe();

  controller.setOptions({});

  expect(listener).toHaveBeenCalledTimes(1);
  expect(controller.getOptions().saturation).toBe(1);
});

test("reduced transparency skips renderer probes and tracks changes only while mounted", () => {
  const preference = Object.assign(new EventTarget(), {
    matches: true,
  });

  const supports = mock(() => false);

  const reset = stubGlobals({
    CSS: {
      supports,
    },

    matchMedia: () => preference,
  });

  try {
    const controller = createGlassSurfaceController();

    const unmount = controller.mount(document.createElement("div"));

    expect(supports).not.toHaveBeenCalled();

    preference.matches = false;

    preference.dispatchEvent(new Event("change"));

    expect(supports).toHaveBeenCalledTimes(1);

    unmount();

    preference.dispatchEvent(new Event("change"));

    expect(supports).toHaveBeenCalledTimes(1);
  } finally {
    reset();
  }
});
