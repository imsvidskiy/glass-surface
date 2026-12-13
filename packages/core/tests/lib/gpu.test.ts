import { afterEach, expect, mock, test } from "bun:test";
import { isSoftwareRenderer, readGpuRenderer } from "../../src/lib/gpu";
import { stubGlobals } from "../globals";

const GPU = "ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)";
const UNMASKED_RENDERER_WEBGL = 0x92_46;

let restore: (() => void) | undefined;

function createContext(readName: () => string) {
  const loseContext = mock();

  const extensions: Record<string, object> = {
    WEBGL_debug_renderer_info: {
      UNMASKED_RENDERER_WEBGL,
    },

    WEBGL_lose_context: {
      loseContext,
    },
  };

  const context = {
    getExtension: (name: string) => (Object.hasOwn(extensions, name) ? extensions[name] : null),
    getParameter: (parameter: number) => (parameter === UNMASKED_RENDERER_WEBGL ? readName() : null),
  };

  return {
    context,
    loseContext,
  };
}

function stubCanvas(context: object | null): void {
  restore = stubGlobals({
    document: {
      createElement: () => ({
        getContext: () => context,
      }),
    },
  });
}

afterEach(() => {
  restore?.();

  restore = undefined;
});

test("readGpuRenderer names the renderer of WebGL and releases its context", () => {
  const { context, loseContext } = createContext(() => GPU);

  stubCanvas(context);

  const renderer = readGpuRenderer();

  expect(renderer).toBe(GPU);
  expect(loseContext).toHaveBeenCalledTimes(1);
});

test("readGpuRenderer releases the context when the browser blocks the renderer query", () => {
  const { context, loseContext } = createContext(() => {
    throw new Error("Renderer query blocked");
  });

  stubCanvas(context);

  const renderer = readGpuRenderer();

  expect(renderer).toBeNull();
  expect(loseContext).toHaveBeenCalledTimes(1);
});

test("readGpuRenderer returns null where WebGL runs only with a major performance caveat", () => {
  stubCanvas(null);

  expect(readGpuRenderer()).toBeNull();
});

test("isSoftwareRenderer recognizes the renderers that draw without the GPU", () => {
  expect(
    isSoftwareRenderer(
      "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver)",
    ),
  ).toBe(true);

  expect(isSoftwareRenderer("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe(true);
  expect(isSoftwareRenderer("Microsoft Basic Render Driver (Software)")).toBe(true);
  expect(isSoftwareRenderer(null)).toBe(true);
});

test("isSoftwareRenderer accepts a GPU and a renderer that the browser does not name", () => {
  expect(isSoftwareRenderer(GPU)).toBe(false);
  expect(isSoftwareRenderer("Mali-G78")).toBe(false);
  expect(isSoftwareRenderer("")).toBe(false);
});
