import { afterEach, expect, mock, test } from "bun:test";
import { EMPTY_SIZE } from "../../src/lib/geometry";
import { createShapeTracer } from "../../src/shape/shape-tracer";
import { stubGlobals } from "../globals";

const SIZE = {
  height: 2,
  width: 3,
};

let restore: () => void;

function setup() {
  const images: ImageStub[] = [];

  class ImageStub {
    naturalHeight = SIZE.height;
    naturalWidth = SIZE.width;
    onerror: (() => void) | null = null;
    onload: (() => void) | null = null;

    constructor() {
      images.push(this);
    }
  }

  const data = new Uint8ClampedArray(SIZE.width * SIZE.height * 4);

  data[7] = 255;
  data[19] = 255;

  const context = {
    createImageData: () => ({
      data: new Uint8ClampedArray(data.length),
    }),

    drawImage: mock(),

    getImageData: () => ({
      data,
    }),

    putImageData: mock(),
  };

  restore = stubGlobals({
    Image: ImageStub,

    document: {
      createElement: () => ({
        getContext: () => context,
        toDataURL: () => "data:image/png;base64,AA==",
      }),
    },

    window: {
      devicePixelRatio: 1,
    },
  });

  const onLoad = mock();

  const tracer = createShapeTracer(onLoad);

  return {
    context,
    images,
    onLoad,
    tracer,
  };
}

afterEach(() => {
  restore();
});

test("a replaced shape cannot finish a later request for the same URL", () => {
  const { images, onLoad, tracer } = setup();

  tracer.load("/a.png");

  const staleError = images[0].onerror;

  tracer.load("/b.png");
  tracer.load("/a.png");

  staleError?.();

  expect(onLoad).not.toHaveBeenCalled();
  expect(tracer.trace(SIZE).state.status).toBe("loading");

  images[2].onerror?.();

  expect(onLoad).toHaveBeenCalledTimes(1);
  expect(tracer.trace(SIZE).state.status).toBe("failed");
});

test("clearing a pending shape detaches its listeners", () => {
  const { images, onLoad, tracer } = setup();

  tracer.load("/a.png");
  tracer.load(null);

  images[0].onload?.();

  expect(onLoad).not.toHaveBeenCalled();
  expect(tracer.trace(SIZE).state.status).toBe("none");
});

test("a loaded shape waits for a size and reuses its signed distance field and masks", () => {
  const { context, images, tracer } = setup();

  tracer.load("/a.png");
  tracer.load("/a.png");

  images[0].onload?.();

  expect(images).toHaveLength(1);
  expect(tracer.trace(EMPTY_SIZE).state.status).toBe("loading");

  const trace = tracer.trace(SIZE);

  expect(trace.state.status).toBe("ready");
  expect(trace.field?.depth).toEqual(new Float32Array([-1, 1, -1, -1, 1, -1]));
  expect(trace.field?.inradius).toBe(1);

  expect(
    tracer.trace({
      ...SIZE,
    }),
  ).toBe(trace);

  expect(context.drawImage).toHaveBeenCalledTimes(1);
  expect(context.putImageData).toHaveBeenCalledTimes(2);
});
