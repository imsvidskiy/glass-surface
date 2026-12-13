import type { Size } from "../lib/geometry";
import { POSITION_LOCATION } from "./shaders";

type PassTarget = {
  framebuffer: WebGLFramebuffer;
  texture: WebGLTexture;
};

type Resources = {
  destroy: () => void;
  halfBlurred: PassTarget;
  refracted: PassTarget;
};

const FULL_SCREEN_TRIANGLE = Float32Array.of(-1, -1, 3, -1, -1, 3);

export const BACKDROP_UNIT = 0;
export const MAP_UNIT = 1;
export const PASS_UNIT = 2;

export function getWebgl2Context(canvas: HTMLCanvasElement): WebGL2RenderingContext {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    stencil: false,
  });

  if (gl === null) {
    throw new Error("WebGL 2 is unavailable");
  }

  return gl;
}

export function createResources(gl: WebGL2RenderingContext): Resources {
  const releases: (() => void)[] = [];

  function track<Resource extends object>(resource: Resource | null, release: (resource: Resource) => void): Resource {
    if (resource === null) {
      throw new Error("Failed to allocate a WebGL resource");
    }

    releases.push(() => release.call(gl, resource));

    return resource;
  }

  function createTriangle(): void {
    const vertexArray = track(gl.createVertexArray(), gl.deleteVertexArray);
    const buffer = track(gl.createBuffer(), gl.deleteBuffer);

    gl.bindVertexArray(vertexArray);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.bufferData(gl.ARRAY_BUFFER, FULL_SCREEN_TRIANGLE, gl.STATIC_DRAW);

    gl.enableVertexAttribArray(POSITION_LOCATION);

    gl.vertexAttribPointer(POSITION_LOCATION, 2, gl.FLOAT, false, 0, 0);
  }

  function createTexture(unit: number): WebGLTexture {
    const texture = track(gl.createTexture(), gl.deleteTexture);

    gl.activeTexture(gl.TEXTURE0 + unit);

    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return texture;
  }

  function createPassTarget(): PassTarget {
    const texture = createTexture(PASS_UNIT);

    const framebuffer = track(gl.createFramebuffer(), gl.deleteFramebuffer);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return {
      framebuffer,
      texture,
    };
  }

  function destroy(): void {
    for (const release of releases) {
      release();
    }

    releases.length = 0;
  }

  try {
    createTriangle();

    createTexture(BACKDROP_UNIT);
    createTexture(MAP_UNIT);

    const refracted = createPassTarget();
    const halfBlurred = createPassTarget();

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    return {
      destroy,
      halfBlurred,
      refracted,
    };
  } catch (error) {
    destroy();

    throw error;
  }
}

export function resizePassTarget(gl: WebGL2RenderingContext, target: PassTarget, size: Size): void {
  gl.activeTexture(gl.TEXTURE0 + PASS_UNIT);

  gl.bindTexture(gl.TEXTURE_2D, target.texture);

  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size.width, size.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
}
