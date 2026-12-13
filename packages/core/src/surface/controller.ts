import { createDisplacementMapper, type MapLayout } from "../displacement/displacement-map";
import { EMPTY_SIZE, haveSameSize, isEmptySize, measureCornerRadius, measureElement, type Size } from "../lib/geometry";
import { haveSameValues, memoizeLatest } from "../lib/memoize";
import { type GlassSurfaceInput, type GlassSurfaceOptions, resolveOptions } from "../options";
import { createShapeTracer, type ShapeState } from "../shape/shape-tracer";
import { createWebglRenderer, type WebglRenderer } from "../webgl/renderer";
import { type GlassMode, resolveMode } from "./mode";
import { canUseSvgBackdropFilter } from "./support";

type MapSource = {
  canvas: HTMLCanvasElement;
};

type Listener = () => void;

type MountedSurface = {
  element: HTMLElement;
  transparency: MediaQueryList | undefined;
  unmount: () => void;
};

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
const REDUCED_TRANSPARENCY = "(prefers-reduced-transparency: reduce)";

function encodeMap({ canvas }: MapSource): string {
  return canvas.toDataURL();
}

function measureSize(element: HTMLElement, previous: Size): Size {
  const size = measureElement(element);

  if (haveSameSize(size, previous)) {
    return previous;
  }

  return size;
}

function measureParentRadius(surface: MountedSurface | null): number {
  const parent = surface?.element.parentElement;

  if (!parent) {
    return 0;
  }

  return measureCornerRadius(parent);
}

export function createGlassSurfaceController(input: GlassSurfaceInput = {}): GlassSurfaceController {
  const listeners = new Set<Listener>();

  const shapeTracer = createShapeTracer(updateState);

  const drawMap = createDisplacementMapper();

  const encodeLatestMap = memoizeLatest(encodeMap);

  let options = resolveOptions(input);

  let mounted: MountedSurface | null = null;
  let renderer: WebglRenderer | null = null;
  let map: HTMLCanvasElement | null = null;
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
    if (mounted?.transparency?.matches) {
      return "fallback";
    }

    return resolveMode({
      hasWebglFailed,
      options,
      supportsSvg: canUseSvgBackdropFilter,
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
      return measureParentRadius(mounted);
    }

    return options.borderRadius;
  }

  function resolveMap(mode: GlassMode, layout: MapLayout): HTMLCanvasElement | null {
    if (mode === "fallback") {
      return null;
    }

    if (isEmptySize(layout.size)) {
      return null;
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
    if (mounted === null) {
      return false;
    }

    const { element } = mounted;

    const size = measureSize(element, state.size);

    const radius = resolveRadius();

    let mode = syncRenderer(element);

    const shape = shapeTracer.trace(size);

    let displacementMap = "";

    try {
      map = resolveMap(mode, {
        field: shape.field,
        radius,
        size,
      });

      displacementMap = resolveMapUrl(mode);
    } catch {
      destroyRenderer();

      map = null;

      mode = "fallback";
    }

    const next: GlassSurfaceState = {
      displacementMap,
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

    if (nextOptions.backdrop !== options.backdrop) {
      hasWebglFailed = false;
    }

    options = nextOptions;

    if (mounted !== null) {
      shapeTracer.load(options.shape);

      refreshState();
    }

    notifyListeners();
  }

  function mount(target: HTMLElement): () => void {
    mounted?.unmount();

    const resizeObserver = new ResizeObserver(updateState);

    const transparency = globalThis.matchMedia?.(REDUCED_TRANSPARENCY);

    function unmount(): void {
      if (mounted?.unmount !== unmount) {
        return;
      }

      resizeObserver.disconnect();

      transparency?.removeEventListener("change", updateState);

      shapeTracer.load(null);

      destroyRenderer();

      mounted = null;
    }

    mounted = {
      element: target,
      transparency,
      unmount,
    };

    hasWebglFailed = false;

    resizeObserver.observe(target);

    transparency?.addEventListener("change", updateState);

    shapeTracer.load(options.shape);

    updateState();

    return unmount;
  }

  return {
    getOptions,
    getState,
    mount,
    setOptions,
    subscribe,
  };
}
