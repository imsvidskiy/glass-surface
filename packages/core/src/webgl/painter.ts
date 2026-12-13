import { EMPTY_SIZE, haveSameSize, scaleSize, type Size } from "../lib/geometry";
import type { GlassSurfaceOptions } from "../options";
import type { BackdropVersion } from "./backdrop";
import type { Frame } from "./frame";
import { createProgram } from "./program";
import { BACKDROP_UNIT, createResources, getWebgl2Context, MAP_UNIT, PASS_UNIT, resizePassTarget } from "./resources";
import {
  BLUR_SHADER,
  BLUR_UNIFORMS,
  COPY_SHADER,
  COPY_UNIFORMS,
  REFRACTION_SHADER,
  REFRACTION_UNIFORMS,
} from "./shaders";

type BackdropTexture = {
  isMipmapped: boolean;
  width: number;
};

type Direction = {
  x: number;
  y: number;
};

export type Painter = {
  clear: () => void;
  destroy: () => void;
  paint: (frame: Frame, options: GlassSurfaceOptions) => void;
  uploadBackdrop: (source: BackdropVersion) => void;
  uploadMap: (map: HTMLCanvasElement) => void;
};

const CHANNELS = "RGBA";

const HORIZONTAL: Direction = {
  x: 1,
  y: 0,
};

const VERTICAL: Direction = {
  x: 0,
  y: 1,
};

const MINIMUM_SIGMA = 0.3;
const MAXIMUM_SIGMA = 4;

export function createPainter(canvas: HTMLCanvasElement): Painter {
  const gl = getWebgl2Context(canvas);

  const refraction = createProgram(gl, REFRACTION_SHADER, REFRACTION_UNIFORMS);
  const blur = createProgram(gl, BLUR_SHADER, BLUR_UNIFORMS);
  const copy = createProgram(gl, COPY_SHADER, COPY_UNIFORMS);

  const resources = createResources(gl);

  const { halfBlurred, refracted } = resources;

  let backdrop: BackdropTexture = {
    isMipmapped: false,
    width: 0,
  };

  let passSize = EMPTY_SIZE;

  function uploadBackdrop({ element, width }: BackdropVersion): void {
    const isMipmapped = element instanceof HTMLImageElement;

    gl.activeTexture(gl.TEXTURE0 + BACKDROP_UNIT);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, element);

    if (isMipmapped !== backdrop.isMipmapped) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, isMipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    }

    if (isMipmapped) {
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    backdrop = {
      isMipmapped,
      width,
    };
  }

  function uploadMap(map: HTMLCanvasElement): void {
    gl.activeTexture(gl.TEXTURE0 + MAP_UNIT);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  }

  function syncCanvasSize(size: Size): void {
    if (haveSameSize(size, canvas)) {
      return;
    }

    canvas.width = size.width;
    canvas.height = size.height;
  }

  function resizePasses(size: Size): void {
    if (haveSameSize(size, passSize)) {
      return;
    }

    passSize = size;

    resizePassTarget(gl, refracted, size);
    resizePassTarget(gl, halfBlurred, size);
  }

  function getLevelOfDetail(frame: Frame, reduction: number): number {
    if (!backdrop.isMipmapped) {
      return 0;
    }

    const texelsPerPixel = (backdrop.width * frame.stepX) / frame.pixelRatio;

    return Math.max(0, Math.log2(texelsPerPixel / reduction));
  }

  function setTarget(output: WebGLFramebuffer | null, target: Size): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, output);

    gl.viewport(0, 0, target.width, target.height);
  }

  function bindInput(input: WebGLTexture, location: WebGLUniformLocation | null): void {
    gl.activeTexture(gl.TEXTURE0 + PASS_UNIT);

    gl.bindTexture(gl.TEXTURE_2D, input);

    gl.uniform1i(location, PASS_UNIT);
  }

  function drawRefraction(
    frame: Frame,
    { blueOffset, distortionScale, greenOffset, redOffset, saturation, xChannel, yChannel }: GlassSurfaceOptions,
    output: WebGLFramebuffer | null,
    target: Size,
    reduction: number,
  ): void {
    const { layoutHeight, layoutWidth, originX, originY, stepX, stepY } = frame;

    setTarget(output, target);

    const uniforms = refraction.activate();

    gl.uniform1i(uniforms.uBackdrop, BACKDROP_UNIT);
    gl.uniform1i(uniforms.uDisplacementMap, MAP_UNIT);

    gl.uniform2f(uniforms.uTargetSize, target.width, target.height);
    gl.uniform2f(uniforms.uSurfaceSize, layoutWidth, layoutHeight);
    gl.uniform2f(uniforms.uBackdropOrigin, originX, originY);
    gl.uniform2f(uniforms.uBackdropStep, stepX, stepY);

    gl.uniform1f(uniforms.uDistortionScale, distortionScale);

    gl.uniform3f(uniforms.uChannelOffset, redOffset, greenOffset, blueOffset);

    gl.uniform1i(uniforms.uHorizontalChannel, CHANNELS.indexOf(xChannel));
    gl.uniform1i(uniforms.uVerticalChannel, CHANNELS.indexOf(yChannel));

    gl.uniform1f(uniforms.uLevelOfDetail, getLevelOfDetail(frame, reduction));
    gl.uniform1f(uniforms.uSaturation, saturation);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawBlur(
    input: WebGLTexture,
    output: WebGLFramebuffer | null,
    target: Size,
    direction: Direction,
    sigma: number,
  ): void {
    setTarget(output, target);

    const uniforms = blur.activate();

    bindInput(input, uniforms.uSource);

    gl.uniform2f(uniforms.uDirection, direction.x, direction.y);
    gl.uniform2f(uniforms.uTargetSize, target.width, target.height);

    gl.uniform1f(uniforms.uSigma, sigma);

    gl.uniform1i(uniforms.uRadius, Math.ceil(sigma * 3));

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawCopy(input: WebGLTexture, target: Size): void {
    setTarget(null, target);

    const uniforms = copy.activate();

    bindInput(input, uniforms.uSource);

    gl.uniform2f(uniforms.uTargetSize, target.width, target.height);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function paint(frame: Frame, options: GlassSurfaceOptions): void {
    const { layoutHeight, layoutWidth, pixelRatio } = frame;

    const layout = {
      height: layoutHeight,
      width: layoutWidth,
    };

    const target = scaleSize(layout, pixelRatio);

    const sigma = Math.max(0, options.displace) * pixelRatio;

    syncCanvasSize(target);

    if (sigma < MINIMUM_SIGMA) {
      drawRefraction(frame, options, null, target, 1);

      return;
    }

    const reduction = Math.min(1, MAXIMUM_SIGMA / sigma);

    const reduced = scaleSize(target, reduction);

    const output = reduction < 1 ? refracted.framebuffer : null;

    resizePasses(reduced);

    drawRefraction(frame, options, refracted.framebuffer, reduced, reduction);

    drawBlur(refracted.texture, halfBlurred.framebuffer, reduced, HORIZONTAL, sigma * reduction);
    drawBlur(halfBlurred.texture, output, reduced, VERTICAL, sigma * reduction);

    if (output !== null) {
      drawCopy(refracted.texture, target);
    }
  }

  function clear(): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  function destroy(): void {
    resources.destroy();

    gl.useProgram(null);

    refraction.destroy();

    blur.destroy();

    copy.destroy();
  }

  return {
    clear,
    destroy,
    paint,
    uploadBackdrop,
    uploadMap,
  };
}
