import type { MapLayout } from "../displacement/displacement-map";
import { createDisplacementMapper } from "../displacement/displacement-map";
import type { Size } from "../lib/geometry";
import { EMPTY_SIZE, isEmptySize, measureCornerRadius, measureElement } from "../lib/geometry";
import { haveSameValues, memoizeLatest } from "../lib/memoize";
import type { GlassSurfaceInput, GlassSurfaceOptions } from "../options";
import { resolveOptions } from "../options";
import type { ShapeState } from "../shape/shape-tracer";
import { createShapeTracer } from "../shape/shape-tracer";
import type { WebglRenderer } from "../webgl/renderer";
import { createWebglRenderer } from "../webgl/renderer";
import type { GlassMode } from "./mode";
import { resolveMode } from "./mode";
import { canUseSvgBackdropFilter } from "./support";

type Listener = () => void;

export type GlassSurfaceState = {
  readonly displacementMap: string;
  readonly mode: GlassMode;
  readonly radius: number;
  readonly shape: ShapeState;
  readonly size: Size;
};

export type GlassSurfaceController = {
  getOptions: () => GlassSurfaceOptions;
  getState: () => GlassSurfaceState;
  mount: (element: HTMLElement) => () => void;
  setOptions: (input: GlassSurfaceInput) => void;
  subscribe: (listener: Listener) => () => void;
};

const CANVAS_SELECTOR = ":scope > .glass-surface__canvas";

function encodeMap({ canvas }: { canvas: HTMLCanvasElement }): string {
  return canvas.toDataURL();
}

function measureSize(element: HTMLElement, previous: Size): Size {
  const size = measureElement(element);

  if (haveSameValues(size, previous)) {
    return previous;
  }

  return size;
}

function measureParentRadius(element: HTMLElement | null): number {
  if (element === null) {
    return 0;
  }

  const { parentElement } = element;

  if (parentElement === null) {
    return 0;
  }

  return measureCornerRadius(parentElement);
}

export function createGlassSurfaceController(input: GlassSurfaceInput = {}): GlassSurfaceController {
  const listeners = new Set<Listener>();
  const shapeTracer = createShapeTracer(updateState);
  const drawMap = createDisplacementMapper();
  const encodeLatestMap = memoizeLatest(encodeMap);

  let options = resolveOptions(input);
  let element: HTMLElement | null = null;
  let renderer: WebglRenderer | null = null;
  let map: HTMLCanvasElement | null = null;
  let isSvgSupported = false;
  let hasWebglFailed = false;

  let state: GlassSurfaceState = {
    displacementMap: "",
    mode: "fallback",
    radius: resolveRadius(),
    shape: shapeTracer.trace(EMPTY_SIZE).state,
    size: EMPTY_SIZE,
  };

  function getOptions(): GlassSurfaceOptions {
    return options;
  }

  function getState(): GlassSurfaceState {
    return state;
  }

  function getMap(): HTMLCanvasElement | null {
    return map;
  }

  function subscribe(listener: Listener): () => void {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function notifyListeners(): void {
    for (const listener of listeners) {
      listener();
    }
  }

  function getMode(): GlassMode {
    return resolveMode({
      hasWebglFailed,
      isSvgSupported,
      options,
    });
  }

  function handleWebglFailure(): void {
    hasWebglFailed = true;

    updateState();
  }

  function createRenderer(surface: HTMLElement): WebglRenderer | null {
    const canvas = surface.querySelector<HTMLCanvasElement>(CANVAS_SELECTOR);

    if (canvas === null) {
      return null;
    }

    try {
      return createWebglRenderer({
        canvas,
        element: surface,
        onFailure: handleWebglFailure,
        readMap: getMap,
        readOptions: getOptions,
      });
    } catch {
      return null;
    }
  }

  function destroyRenderer(): void {
    renderer?.destroy();
    renderer = null;
  }

  function syncRenderer(surface: HTMLElement): GlassMode {
    const mode = getMode();

    if (mode !== "webgl") {
      destroyRenderer();

      return mode;
    }

    if (renderer !== null) {
      return mode;
    }

    renderer = createRenderer(surface);

    if (renderer !== null) {
      return mode;
    }

    hasWebglFailed = true;

    return getMode();
  }

  function resolveRadius(): number {
    if (options.borderRadius === "inherit") {
      return measureParentRadius(element);
    }

    return options.borderRadius;
  }

  function resolveMap(mode: GlassMode, layout: MapLayout): HTMLCanvasElement | null {
    if (mode === "fallback") {
      return null;
    }

    if (isEmptySize(layout.size)) {
      return map;
    }

    return drawMap(options, layout);
  }

  function resolveMapUrl(mode: GlassMode): string {
    if (mode !== "svg") {
      return "";
    }

    if (map === null) {
      return "";
    }

    return encodeLatestMap({
      canvas: map,
    });
  }

  function refreshState(): boolean {
    if (element === null) {
      return false;
    }

    const size = measureSize(element, state.size);
    const radius = resolveRadius();
    const mode = syncRenderer(element);
    const shape = shapeTracer.trace(size);

    map = resolveMap(mode, {
      field: shape.field,
      radius,
      size,
    });

    const next: GlassSurfaceState = {
      displacementMap: resolveMapUrl(mode),
      mode,
      radius,
      shape: shape.state,
      size,
    };

    if (haveSameValues(state, next)) {
      return false;
    }

    state = next;

    return true;
  }

  function updateState(): void {
    if (refreshState()) {
      notifyListeners();
    }
  }

  function setOptions(nextInput: GlassSurfaceInput): void {
    const nextOptions = resolveOptions(nextInput);

    if (haveSameValues(options, nextOptions)) {
      return;
    }

    options = nextOptions;

    shapeTracer.load(options.shape);
    refreshState();
    notifyListeners();
  }

  function mount(target: HTMLElement): () => void {
    const resizeObserver = new ResizeObserver(updateState);

    element = target;
    isSvgSupported = canUseSvgBackdropFilter();

    resizeObserver.observe(target);
    shapeTracer.load(options.shape);
    updateState();

    return () => {
      resizeObserver.disconnect();
      destroyRenderer();

      element = null;
    };
  }

  return {
    getOptions,
    getState,
    mount,
    setOptions,
    subscribe,
  };
}
