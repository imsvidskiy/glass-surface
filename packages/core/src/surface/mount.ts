import type { GlassSurfaceInput } from "../options";
import { createGlassSurfaceController } from "./controller";
import { describeFilter, type FilterDescription, type FilterPrimitive, type SvgAttributes } from "./filter";
import { getSurfaceClasses, getSurfaceProperties, type SurfaceProperties, toFilterId } from "./styles";

type InlineProperty = {
  priority: string;
  value: string;
};

export type GlassSurfaceInstance = {
  destroy: () => void;
  update: (input: GlassSurfaceInput) => void;
};

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const DECORATIONS = ["frame", "glow", "line"];

let instanceCount = 0;

function createFilterId(): string {
  instanceCount += 1;

  return toFilterId(String(instanceCount));
}

function setAttributes(node: Element, attributes: SvgAttributes): void {
  for (const [name, value] of Object.entries(attributes)) {
    const text = String(value);

    if (node.getAttribute(name) !== text) {
      node.setAttribute(name, text);
    }
  }
}

function createSvgElement(tag: string, attributes: SvgAttributes): SVGElement {
  const node = document.createElementNS(SVG_NAMESPACE, tag);

  setAttributes(node, attributes);

  return node;
}

function toPrimitiveAttributes({ attributes, result }: FilterPrimitive): SvgAttributes {
  return {
    result,
    ...attributes,
  };
}

function createFilter({ attributes, primitives }: FilterDescription): SVGElement {
  const filter = createSvgElement("filter", attributes);

  for (const primitive of primitives) {
    filter.append(createSvgElement(primitive.tag, toPrimitiveAttributes(primitive)));
  }

  return filter;
}

function updateFilter(filter: Element, { attributes, primitives }: FilterDescription): void {
  setAttributes(filter, attributes);

  for (const [index, primitive] of primitives.entries()) {
    setAttributes(filter.children[index], toPrimitiveAttributes(primitive));
  }
}

function renderFilter(root: SVGElement, description: FilterDescription | null): void {
  const filter = root.firstElementChild;

  if (description === null) {
    filter?.remove();

    return;
  }

  if (filter === null) {
    root.append(createFilter(description));

    return;
  }

  updateFilter(filter, description);
}

function createPart(tag: "canvas" | "div" | "span", name: string): HTMLElement {
  const part = document.createElement(tag);

  part.className = `glass-surface__${name}`;

  return part;
}

function syncClasses(element: HTMLElement, added: Set<string>, classes: string[]): void {
  for (const name of added) {
    if (!classes.includes(name)) {
      element.classList.remove(name);

      added.delete(name);
    }
  }

  for (const name of classes) {
    if (!element.classList.contains(name)) {
      element.classList.add(name);

      added.add(name);
    }
  }
}

function syncProperties(
  style: CSSStyleDeclaration,
  originals: Map<string, InlineProperty>,
  properties: SurfaceProperties,
): void {
  for (const [name, original] of originals) {
    if (!Object.hasOwn(properties, name)) {
      style.setProperty(name, original.value, original.priority);

      originals.delete(name);
    }
  }

  for (const [name, value] of Object.entries(properties)) {
    const current = style.getPropertyValue(name);

    if (!originals.has(name)) {
      originals.set(name, {
        priority: style.getPropertyPriority(name),
        value: current,
      });
    }

    if (current !== value) {
      style.setProperty(name, value);
    }
  }
}

export function createGlassSurface(element: HTMLElement, input: GlassSurfaceInput = {}): GlassSurfaceInstance {
  const filterId = createFilterId();

  const controller = createGlassSurfaceController(input);

  const canvas = createPart("canvas", "canvas");
  const content = createPart("div", "content");

  const filterRoot = createSvgElement("svg", {
    "aria-hidden": "true",
    class: "glass-surface__filter",
  });

  const decorations = [canvas, ...DECORATIONS.map((name) => createPart("span", name))];

  const addedClasses = new Set<string>();
  const originalProperties = new Map<string, InlineProperty>();
  let isDestroyed = false;

  function renderSurface(): void {
    const options = controller.getOptions();
    const state = controller.getState();

    syncClasses(element, addedClasses, getSurfaceClasses(state));

    syncProperties(element.style, originalProperties, getSurfaceProperties(filterId, options, state));

    renderFilter(filterRoot, describeFilter(filterId, options, state));
  }

  for (const decoration of decorations) {
    decoration.ariaHidden = "true";
  }

  content.append(...element.childNodes);

  element.append(filterRoot, ...decorations, content);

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

    syncClasses(element, addedClasses, []);

    syncProperties(element.style, originalProperties, {});

    filterRoot.remove();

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
