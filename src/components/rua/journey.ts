const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The counter and the 3D orbit share the same geometry, including the fixed-header inset. */
export function methodProgress(top: number, height: number, viewportHeight: number, stickyHeight?: number, inset = 0) {
  const pinned = stickyHeight !== undefined && height > stickyHeight;
  const distance = pinned ? height - stickyHeight : height;
  const passed = pinned ? inset - top : viewportHeight * 0.8 - top;
  return clamp(passed / Math.max(1, distance));
}

export function methodStep(progress: number, count: number) {
  return Math.min(count, 1 + Math.floor(clamp(progress) * count));
}
