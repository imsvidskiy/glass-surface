import type { FilterDescription, FilterPrimitive, SvgAttributes } from "./filter";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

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

export function createFilterRoot(): SVGElement {
  return createSvgElement("svg", {
    "aria-hidden": "true",
    class: "glass-surface__filter",
  });
}

export function renderFilter(root: SVGElement, description: FilterDescription | null): void {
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
