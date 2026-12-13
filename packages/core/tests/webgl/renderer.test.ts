import { afterEach, expect, mock, test } from "bun:test";
import { type Backdrop, resolveOptions } from "../../src/options";
import { createWebglRenderer } from "../../src/webgl/renderer";
import { createResources } from "../../src/webgl/resources";
import { stubGlobals } from "../globals";

type Observe = (entries: Pick<IntersectionObserverEntry, "isIntersecting">[]) => void;

const BOUNDS = {
  height: 80,
  left: 0,
  top: 0,
  width: 200,
  x: 0,
  y: 0,
};

class ImageStub {
  complete = true;
  currentSrc = "/photo.jpg";
  naturalHeight = BOUNDS.height;
  naturalWidth = BOUNDS.width;

  getBoundingClientRect() {
    return BOUNDS;
  }
}

class VideoStub {
  HAVE_CURRENT_DATA = 2;
  currentSrc = "/video.mp4";
  currentTime = 0;
  readyState = 0;
  videoHeight = BOUNDS.height;
  videoWidth = BOUNDS.width;

  getBoundingClientRect() {
    return BOUNDS;
  }
}

class CanvasStub extends EventTarget {
  height = BOUNDS.height;
  width = BOUNDS.width;

  getBoundingClientRect() {
    return BOUNDS;
  }
}

let restoreGlobals: (() => void) | undefined;

function createContext() {
  function noop() {}

  return {
    activeTexture: noop,
    attachShader: noop,
    bindAttribLocation: noop,
    bindBuffer: noop,
    bindFramebuffer: mock(),
    bindTexture: noop,
    bindVertexArray: noop,
    bufferData: noop,
    clear: mock(),
    compileShader: noop,
    createBuffer: () => ({}),
    createFramebuffer: mock<() => WebGLFramebuffer | null>(() => ({})),
    createProgram: mock(() => ({})),
    createShader: () => ({}),
    createTexture: () => ({}),
    createVertexArray: () => ({}),
    deleteBuffer: mock(),
    deleteFramebuffer: mock(),
    deleteProgram: mock(),
    deleteShader: mock(),
    deleteTexture: mock(),
    deleteVertexArray: mock(),
    drawArrays: mock(),
    enableVertexAttribArray: noop,
    framebufferTexture2D: noop,
    generateMipmap: noop,
    getProgramParameter: () => true,
    getShaderInfoLog: () => "",
    getShaderParameter: mock(() => true),
    getUniformLocation: noop,
    linkProgram: noop,
    pixelStorei: noop,
    shaderSource: noop,
    texImage2D: mock(),
    texParameteri: noop,
    uniform1f: noop,
    uniform1i: noop,
    uniform2f: noop,
    uniform3f: noop,
    useProgram: noop,
    vertexAttribPointer: noop,
    viewport: noop,
  };
}

function mount(displace = 0) {
  const gl = createContext();

  const frames = new Set<FrameRequestCallback>();

  let observe: Observe;

  class ObserverStub {
    constructor(callback: Observe) {
      observe = callback;
    }

    observe() {}

    disconnect() {}
  }

  restoreGlobals = stubGlobals({
    HTMLCanvasElement: CanvasStub,
    HTMLImageElement: ImageStub,
    HTMLVideoElement: VideoStub,
    IntersectionObserver: ObserverStub,
    cancelAnimationFrame: () => frames.clear(),
    document: new EventTarget(),

    getComputedStyle: () => ({
      objectFit: "fill",
    }),

    requestAnimationFrame: (callback: FrameRequestCallback) => {
      frames.add(callback);

      return 0;
    },

    window: {
      devicePixelRatio: 1,
    },
  });

  const image = new ImageStub();

  const backdrop = {
    current: image as CanvasStub | ImageStub | VideoStub | null,
  };

  const canvas = Object.assign(new CanvasStub(), {
    getContext: () => gl,
  });

  const element = {
    getBoundingClientRect: () => BOUNDS,
    offsetHeight: BOUNDS.height,
    offsetWidth: BOUNDS.width,
  };

  const map = new CanvasStub() as unknown as HTMLCanvasElement;

  const onFailure = mock();

  const options = resolveOptions({
    backdrop: backdrop as unknown as Backdrop,
    displace,
  });

  const renderer = createWebglRenderer({
    canvas: canvas as unknown as HTMLCanvasElement,
    element: element as unknown as HTMLElement,
    onFailure,
    readMap: () => map,
    readOptions: () => options,
  });

  function tick(count = 1): void {
    for (let frame = 0; frame < count; frame += 1) {
      const callbacks = Array.from(frames);

      frames.clear();

      for (const callback of callbacks) {
        callback(frame);
      }
    }
  }

  function setVisibility(...values: boolean[]): void {
    observe(
      values.map((isIntersecting) => ({
        isIntersecting,
      })),
    );
  }

  return {
    backdrop,
    frames,
    gl,
    image,
    onFailure,
    renderer,
    setVisibility,
    tick,
  };
}

afterEach(() => {
  restoreGlobals?.();

  restoreGlobals = undefined;
});

test.each([
  [0, 1, 1],
  [0.8, 3, 2],
  [8, 4, 3],
])("displace %d, draw count %d, program count %d", (displace, draws, programs) => {
  const { gl, onFailure, tick } = mount(displace);

  tick();

  expect(onFailure).not.toHaveBeenCalled();
  expect(gl.drawArrays).toHaveBeenCalledTimes(draws);
  expect(gl.createProgram).toHaveBeenCalledTimes(programs);
  expect(gl.bindFramebuffer.mock.lastCall?.[1]).toBeNull();
});

test("a stationary image reuses its textures and the previous drawing", () => {
  const { gl, tick } = mount();

  tick(2);

  expect(gl.drawArrays).toHaveBeenCalledTimes(1);
  expect(gl.texImage2D).toHaveBeenCalledTimes(2);
});

test("an unavailable backdrop clears the old image once and resumes after loading", () => {
  const { gl, image, tick } = mount();

  tick();

  image.complete = false;

  tick(2);

  expect(gl.clear).toHaveBeenCalledTimes(1);
  expect(gl.drawArrays).toHaveBeenCalledTimes(1);

  image.complete = true;

  tick();

  expect(gl.drawArrays).toHaveBeenCalledTimes(2);
});

test("a canvas updates on every frame without uploading the map again", () => {
  const { backdrop, gl, tick } = mount();

  backdrop.current = new CanvasStub();

  tick(2);

  expect(gl.drawArrays).toHaveBeenCalledTimes(2);
  expect(gl.texImage2D).toHaveBeenCalledTimes(3);
});

test("a video waits for data and reuses its texture until playback advances", () => {
  const { backdrop, gl, tick } = mount();

  const video = new VideoStub();

  backdrop.current = video;

  tick();

  expect(gl.drawArrays).not.toHaveBeenCalled();

  video.readyState = video.HAVE_CURRENT_DATA;

  tick(2);

  expect(gl.drawArrays).toHaveBeenCalledTimes(1);

  video.currentTime = 1;

  tick();

  expect(gl.drawArrays).toHaveBeenCalledTimes(2);
  expect(gl.texImage2D).toHaveBeenCalledTimes(3);
});

test("the latest intersection controls visibility until destruction", () => {
  const { frames, gl, renderer, setVisibility, tick } = mount();

  setVisibility(true, false);

  tick();

  expect(frames.size).toBe(0);
  expect(gl.drawArrays).not.toHaveBeenCalled();

  setVisibility(true);

  tick();

  expect(gl.drawArrays).toHaveBeenCalledTimes(1);

  setVisibility(false);

  tick();

  renderer.destroy();

  setVisibility(true);

  expect(frames.size).toBe(0);
});

test("destroy releases a pending frame and every allocated resource exactly once", () => {
  const { frames, gl, renderer, tick } = mount(0.8);

  tick();

  renderer.destroy();
  renderer.destroy();

  expect(frames.size).toBe(0);
  expect(gl.deleteProgram).toHaveBeenCalledTimes(2);
  expect(gl.deleteBuffer).toHaveBeenCalledTimes(1);
  expect(gl.deleteVertexArray).toHaveBeenCalledTimes(1);
  expect(gl.deleteTexture).toHaveBeenCalledTimes(4);
  expect(gl.deleteFramebuffer).toHaveBeenCalledTimes(2);
});

test("a failed fragment shader releases both shaders and its program", () => {
  const { frames, gl, onFailure, tick } = mount();

  gl.getShaderParameter.mockReturnValueOnce(true).mockReturnValueOnce(false);

  tick();

  expect(onFailure).toHaveBeenCalledTimes(1);
  expect(gl.deleteShader).toHaveBeenCalledTimes(2);
  expect(gl.deleteProgram).toHaveBeenCalledTimes(1);
  expect(gl.drawArrays).not.toHaveBeenCalled();
  expect(gl.deleteTexture).toHaveBeenCalledTimes(4);
  expect(frames.size).toBe(0);
});

test("a failed framebuffer allocation releases only the resources already allocated", () => {
  const gl = createContext();

  gl.createFramebuffer.mockReturnValueOnce(null);

  const allocate = () => {
    return createResources(gl as unknown as WebGL2RenderingContext);
  };

  expect(allocate).toThrow("Failed to allocate a WebGL resource");
  expect(gl.deleteBuffer).toHaveBeenCalledTimes(1);
  expect(gl.deleteVertexArray).toHaveBeenCalledTimes(1);
  expect(gl.deleteTexture).toHaveBeenCalledTimes(3);
  expect(gl.deleteFramebuffer).not.toHaveBeenCalled();
});
