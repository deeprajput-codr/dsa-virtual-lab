// Returns true when the browser can create a WebGL context. Used to decide between the
// 3D laboratory and the 2D fallback. Creating and immediately releasing a canvas is cheap.
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    // Release the context so it does not count against the browser's limit.
    const loseContext = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return true;
  } catch {
    return false;
  }
}
