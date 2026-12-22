export type Source = { css: string; tsx: string; jsx: string };
const got = new Map<string, Promise<Source>>();

/** The code of one component, animation or shared file. It's only fetched when someone looks at it, and once per visit. */
export function loadSource(id: string) {
  const before = got.get(id);
  if (before) return before;
  const now = fetch(`/code/${id}.json`).then((r) => { if (!r.ok) throw new Error(`${id} didn't load.`); return r.json() as Promise<Source>; });
  now.catch(() => got.delete(id));
  got.set(id, now);
  return now;
}
