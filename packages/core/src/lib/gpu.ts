const SOFTWARE_RENDERERS = /llvmpipe|softpipe|software|swiftshader/iu;

function readRendererName(context: WebGLRenderingContext): string {
  const debugInfo = context.getExtension("WEBGL_debug_renderer_info");

  if (debugInfo === null) {
    return "";
  }

  return String(context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
}

function releaseContext(context: WebGLRenderingContext): void {
  const loseContext = context.getExtension("WEBGL_lose_context");

  if (loseContext === null) {
    return;
  }

  loseContext.loseContext();
}

export function readGpuRenderer(): string | null {
  const canvas = document.createElement("canvas");

  const context = canvas.getContext("webgl", {
    failIfMajorPerformanceCaveat: true,
  });

  if (context === null) {
    return null;
  }

  const renderer = readRendererName(context);

  releaseContext(context);

  return renderer;
}

export function isSoftwareRenderer(renderer: string | null): boolean {
  if (renderer === null) {
    return true;
  }

  return SOFTWARE_RENDERERS.test(renderer);
}
