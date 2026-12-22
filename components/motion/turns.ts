import { isTouch } from "../device";

/** How many previews may run at once. Heavy ones use WebGL or redraw a canvas all the time. The rest are mostly CSS. */
export const LIMITS = { heavy: { desktop: 2, touch: 1 }, light: { desktop: 9, touch: 4 } };
export type Cost = keyof typeof LIMITS;
type Turn = { stop: () => void };
const running: Record<Cost, Turn[]> = { heavy: [], light: [] };

/** Asks to run. Someone who presses Play always gets to, and the one that has run longest stops. Without asked, it waits for a free place and may be told no. */
export function takeTurn(cost: Cost, stop: () => void, asked: boolean) {
  const list = running[cost], most = LIMITS[cost][isTouch() ? "touch" : "desktop"];
  if (list.length >= most) { if (!asked) return null; list.shift()!.stop(); }
  const turn = { stop };
  list.push(turn);
  return () => { const at = list.indexOf(turn); if (at >= 0) list.splice(at, 1); };
}
/** For tests and debugging. */
export const runningNow = () => ({ heavy: running.heavy.length, light: running.light.length });
