import { POSITION_LOCATION, VERTEX_SHADER } from "./shaders";

type Program<Uniform extends string> = {
  activate: () => Record<Uniform, WebGLUniformLocation | null>;
  destroy: () => void;
};

function attachShader(gl: WebGL2RenderingContext, program: WebGLProgram, type: GLenum, source: string): void {
  const shader = gl.createShader(type);

  if (shader === null) {
    throw new Error("Failed to create a WebGL shader");
  }

  try {
    gl.shaderSource(shader, source);

    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);

      throw new Error(`Failed to compile a WebGL shader: ${log}`);
    }

    gl.attachShader(program, shader);
  } finally {
    gl.deleteShader(shader);
  }
}

function linkProgram(gl: WebGL2RenderingContext, fragmentSource: string): WebGLProgram {
  const program = gl.createProgram();

  if (program === null) {
    throw new Error("Failed to create a WebGL program");
  }

  try {
    attachShader(gl, program, gl.VERTEX_SHADER, VERTEX_SHADER);
    attachShader(gl, program, gl.FRAGMENT_SHADER, fragmentSource);

    gl.bindAttribLocation(program, POSITION_LOCATION, "aPosition");

    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program);

      throw new Error(`Failed to link the WebGL program: ${log}`);
    }

    return program;
  } catch (error) {
    gl.deleteProgram(program);

    throw error;
  }
}

export function createProgram<Uniform extends string>(
  gl: WebGL2RenderingContext,
  fragmentSource: string,
  uniformNames: readonly Uniform[],
): Program<Uniform> {
  const uniforms = {} as Record<Uniform, WebGLUniformLocation | null>;
  let handle: WebGLProgram | null = null;

  function activate(): Record<Uniform, WebGLUniformLocation | null> {
    if (handle === null) {
      handle = linkProgram(gl, fragmentSource);

      for (const name of uniformNames) {
        uniforms[name] = gl.getUniformLocation(handle, name);
      }
    }

    gl.useProgram(handle);

    return uniforms;
  }

  function destroy(): void {
    if (handle !== null) {
      gl.deleteProgram(handle);
    }
  }

  return {
    activate,
    destroy,
  };
}
