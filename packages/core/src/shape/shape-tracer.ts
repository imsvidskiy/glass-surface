import { isEmptySize, type Rectangle, type Size } from "../lib/geometry";
import { memoizeLatest } from "../lib/memoize";
import { getPixelRatio } from "../lib/pixel-ratio";
import { measureShape, type ShapeField } from "./shape-field";
import { createGlowMask, createLineMask } from "./shape-masks";

type ShapeLoad = {
  image: HTMLImageElement;
  source: string;
  status: "failed" | "loaded" | "loading";
  trace: (input: OutlineInput) => ShapeTrace;
};

type OutlineInput = Size & {
  pixelRatio: number;
};

export type ShapeOutline = {
  box: Rectangle;
  glowMask: string;
  lineMask: string;
  source: string;
};

export type ShapeState =
  | {
      readonly status: "failed";
    }
  | {
      readonly status: "loading";
    }
  | {
      readonly status: "none";
    }
  | {
      readonly outline: ShapeOutline;
      readonly status: "ready";
    };

export type ShapeTrace = {
  field: ShapeField | null;
  state: ShapeState;
};

export type ShapeTracer = {
  load: (source: string | null) => void;
  trace: (size: Size) => ShapeTrace;
};

const CELL_BUDGET = 400_000;

function emptyTrace(status: Exclude<ShapeState["status"], "ready">): ShapeTrace {
  return {
    field: null,

    state: {
      status,
    },
  };
}

const EMPTY_TRACES = {
  failed: emptyTrace("failed"),
  loading: emptyTrace("loading"),
  none: emptyTrace("none"),
};

function detachImage(image: HTMLImageElement): void {
  image.onload = null;
  image.onerror = null;
}

function traceOutline(image: HTMLImageElement, { height, pixelRatio, width }: OutlineInput): ShapeTrace {
  const size = {
    height,
    width,
  };

  const cellsPerPixel = Math.min(pixelRatio, Math.sqrt(CELL_BUDGET / (width * height)));

  try {
    const field = measureShape(image, size, cellsPerPixel);

    return {
      field,

      state: {
        outline: {
          box: field.box,
          glowMask: createGlowMask(field),
          lineMask: createLineMask(field),
          source: image.src,
        },

        status: "ready",
      },
    };
  } catch {
    return EMPTY_TRACES.failed;
  }
}

export function createShapeTracer(onLoad: () => void): ShapeTracer {
  let current: ShapeLoad | null = null;

  function load(input: string | null): void {
    const source = input === "" ? null : input;

    if (source === current?.source) {
      return;
    }

    if (current?.status === "loading") {
      detachImage(current.image);
    }

    if (source === null) {
      current = null;

      return;
    }

    const image = new Image();

    const request: ShapeLoad = {
      image,
      source,
      status: "loading",
      trace: memoizeLatest((input: OutlineInput) => traceOutline(image, input)),
    };

    function finish(status: "failed" | "loaded"): void {
      if (current !== request) {
        return;
      }

      detachImage(image);

      request.status = status;

      onLoad();
    }

    current = request;

    image.crossOrigin = "anonymous";
    image.decoding = "async";

    image.onload = () => {
      finish("loaded");
    };

    image.onerror = () => {
      finish("failed");
    };

    image.src = source;
  }

  function trace(size: Size): ShapeTrace {
    if (current === null) {
      return EMPTY_TRACES.none;
    }

    if (current.status !== "loaded") {
      return EMPTY_TRACES[current.status];
    }

    if (isEmptySize(size)) {
      return EMPTY_TRACES.loading;
    }

    return current.trace({
      height: size.height,
      pixelRatio: getPixelRatio(),
      width: size.width,
    });
  }

  return {
    load,
    trace,
  };
}
