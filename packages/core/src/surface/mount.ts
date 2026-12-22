import type { GlassSurfaceInput } from "../options";
import { createGlassSurfaceController } from "./controller";
import { describeFilter } from "./filter";
import { createFilterRoot, renderFilter } from "./filter-element";
import { createHost } from "./host";
import { getSurfaceClasses, getSurfaceProperties, toFilterId } from "./styles";

export type GlassSurfaceInstance = {
  destroy: () => void;
  update: (input: GlassSurfaceInput) => void;
};

let instanceCount = 0;

function createFilterId(): string {
  instanceCount += 1;

  return toFilterId(String(instanceCount));
}

function createPart(tag: "canvas" | "div" | "span", name: string): HTMLElement {
  const part = document.createElement(tag);

  part.className = `glass-surface__${name}`;

  return part;
}

function createDecoration(tag: "canvas" | "span", name: string): HTMLElement {
  const decoration = createPart(tag, name);

  decoration.ariaHidden = "true";

  return decoration;
}

export function createGlassSurface(element: HTMLElement, input: GlassSurfaceInput = {}): GlassSurfaceInstance {
  const filterId = createFilterId();

  const controller = createGlassSurfaceController(input);

  const host = createHost(element);

  const content = createPart("div", "content");
  const filterRoot = createFilterRoot();

  const decorations = [
    filterRoot,
    createDecoration("canvas", "canvas"),
    createDecoration("span", "frame"),
    createDecoration("span", "glow"),
    createDecoration("span", "line"),
  ];

  let isDestroyed = false;

  function renderSurface(): void {
    const options = controller.getOptions();
    const state = controller.getState();

    host.sync(getSurfaceClasses(state), getSurfaceProperties(filterId, options, state));

    renderFilter(filterRoot, describeFilter(filterId, options, state));
  }

  content.append(...element.childNodes);

  element.append(...decorations, content);

  const unmount = controller.mount(element);
  const unsubscribe = controller.subscribe(renderSurface);

  renderSurface();

  function destroy(): void {
    if (isDestroyed) {
      return;
    }

    isDestroyed = true;

    unmount();

    unsubscribe();

    host.restore();

    for (const decoration of decorations) {
      decoration.remove();
    }

    content.replaceWith(...content.childNodes);
  }

  function update(nextInput: GlassSurfaceInput): void {
    if (isDestroyed) {
      return;
    }

    controller.setOptions({
      ...controller.getOptions(),
      ...nextInput,
    });
  }

  return {
    destroy,
    update,
  };
}
