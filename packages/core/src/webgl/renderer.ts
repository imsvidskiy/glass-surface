import { haveSameValues } from "../lib/memoize";
import type { GlassSurfaceOptions } from "../options";
import { type BackdropVersion, readBackdropVersion } from "./backdrop";
import { type Frame, measureFrame } from "./frame";
import { createPainter } from "./painter";

type Drawing = Frame & {
  backdrop: BackdropVersion;
  map: HTMLCanvasElement;
  options: GlassSurfaceOptions;
};

export type RendererSource = {
  canvas: HTMLCanvasElement;
  element: HTMLElement;
  onFailure: () => void;
  readMap: () => HTMLCanvasElement | null;
  readOptions: () => GlassSurfaceOptions;
};

export type WebglRenderer = {
  destroy: () => void;
};

function isLatest(latest: Drawing | null, next: Drawing): boolean {
  if (latest === null) {
    return false;
  }

  return haveSameValues(latest, next);
}

export function createWebglRenderer({
  canvas,
  element,
  onFailure,
  readMap,
  readOptions,
}: RendererSource): WebglRenderer {
  const painter = createPainter(canvas);

  const lifetime = new AbortController();

  let visibilityObserver: IntersectionObserver | undefined;
  let drawn: Drawing | null = null;
  let frameRequest: number | null = null;
  let isVisible = true;

  function isRunning(): boolean {
    if (lifetime.signal.aborted) {
      return false;
    }

    if (document.hidden) {
      return false;
    }

    return isVisible;
  }

  function scheduleFrame(): void {
    if (frameRequest !== null) {
      return;
    }

    if (isRunning()) {
      frameRequest = requestAnimationFrame(renderFrame);
    }
  }

  function clearDrawing(): void {
    if (drawn === null) {
      return;
    }

    painter.clear();

    drawn = null;
  }

  function renderSurface(): void {
    const options = readOptions();

    const backdrop = readBackdropVersion(options.backdrop, drawn?.backdrop);

    if (backdrop === null) {
      clearDrawing();

      return;
    }

    const map = readMap();

    if (map === null) {
      clearDrawing();

      return;
    }

    const frame = measureFrame(element, backdrop);

    if (frame === null) {
      clearDrawing();

      return;
    }

    const drawing: Drawing = {
      ...frame,
      backdrop,
      map,
      options,
    };

    if (isLatest(drawn, drawing)) {
      return;
    }

    if (backdrop !== drawn?.backdrop) {
      painter.uploadBackdrop(backdrop);
    }

    if (map !== drawn?.map) {
      painter.uploadMap(map);
    }

    painter.paint(frame, options);

    drawn = drawing;
  }

  function renderFrame(): void {
    frameRequest = null;

    if (!isRunning()) {
      return;
    }

    try {
      renderSurface();
    } catch {
      handleFailure();

      return;
    }

    scheduleFrame();
  }

  function handleIntersection(entries: IntersectionObserverEntry[]): void {
    const latest = entries.at(-1);

    if (latest === undefined) {
      return;
    }

    isVisible = latest.isIntersecting;

    scheduleFrame();
  }

  function handleFailure(): void {
    destroy();

    onFailure();
  }

  function destroy(): void {
    if (lifetime.signal.aborted) {
      return;
    }

    lifetime.abort();

    if (frameRequest !== null) {
      cancelAnimationFrame(frameRequest);
    }

    visibilityObserver?.disconnect();

    clearDrawing();

    painter.destroy();
  }

  try {
    visibilityObserver = new IntersectionObserver(handleIntersection);

    visibilityObserver.observe(element);

    document.addEventListener("visibilitychange", scheduleFrame, {
      signal: lifetime.signal,
    });

    canvas.addEventListener("webglcontextlost", handleFailure, {
      signal: lifetime.signal,
    });

    scheduleFrame();
  } catch (error) {
    destroy();

    throw error;
  }

  return {
    destroy,
  };
}
