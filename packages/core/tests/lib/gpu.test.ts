import { afterEach, expect, test } from "bun:test";
import { isSoftwareRenderer, readGpuRenderer } from "../../src/lib/gpu";

type ContextStub = {
  context: WebGLRenderingContext;
  isReleased: () => boolean;
};

const UNMASKED_RENDERER_WEBGL = 0x92_46;

function createContext(renderer: string): ContextStub {
  let isReleased = false;

  const extensions: Record<string, object> = {
    WEBGL_debug_renderer_info: {
      UNMASKED_RENDERER_WEBGL,
    },
    WEBGL_lose_context: {
      loseContext: () => {
        isReleased = true;
      },
    },
  };

  const context = {
    getExtension: (name: string) => {
      if (!Object.hasOwn(extensions, name)) {
        return null;
      }

      return extensions[name];
    },
    getParameter: (parameter: number) => {
      if (parameter === UNMASKED_RENDERER_WEBGL) {
        return renderer;
      }

      return null;
    },
  };

  return {
    context: context as unknown as WebGLRenderingContext,
    isReleased: () => {
      return isReleased;
    },
  };
}

function stubCanvas(context: WebGLRenderingContext | null): void {
  const canvas = {
    getContext: () => {
      return context;
    },
  };

  globalThis.document = {
    createElement: () => {
      return canvas;
    },
  } as unknown as Document;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "document");
});

test("readGpuRenderer names the renderer of WebGL and releases its context", () => {
  const { context, isReleased } = createContext("ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)");

  stubCanvas(context);

  expect(readGpuRenderer()).toBe("ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)");
  expect(isReleased()).toBe(true);
});

test("readGpuRenderer returns null where WebGL runs only with a major performance caveat", () => {
  stubCanvas(null);

  expect(readGpuRenderer()).toBeNull();
});

test("isSoftwareRenderer recognizes the renderers that draw without the GPU", () => {
  expect(
    isSoftwareRenderer(
      "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver)"
    )
  ).toBe(true);
  expect(isSoftwareRenderer("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe(true);
  expect(isSoftwareRenderer("Microsoft Basic Render Driver (Software)")).toBe(true);
  expect(isSoftwareRenderer(null)).toBe(true);
});

test("isSoftwareRenderer accepts a GPU and a renderer that the browser does not name", () => {
  expect(isSoftwareRenderer("ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)")).toBe(false);
  expect(isSoftwareRenderer("Mali-G78")).toBe(false);
  expect(isSoftwareRenderer("")).toBe(false);
});
