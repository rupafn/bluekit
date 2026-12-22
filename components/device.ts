/** Whether to hold back on downloads. Only Chromium browsers can say so. Others get the normal page. */
export function savesData() {
  if (typeof navigator === "undefined") return false;
  const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(line?.saveData || /(^|-)2g$/.test(line?.effectiveType ?? "") || matchMedia("(prefers-reduced-data: reduce)").matches);
}
export const wantsStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A phone or tablet, by how it's used and not by how fast it seems. */
export const isTouch = () => matchMedia("(hover: none) and (pointer: coarse)").matches;
