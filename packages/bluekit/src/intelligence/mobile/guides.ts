import { BOTH, type Guide, type Os, type Proof, type Topic } from "./types.ts";
import type { Evidence } from "../design/types.ts";

type Rest = { avoid?: string; rn?: string; refs?: string[]; rules?: string[]; on?: Os[]; tags?: string };
const EV: Record<string, Evidence> = { r: "research", t: "theory", h: "heuristic", s: "standard", c: "convention", p: "preference" };
const PR: Record<string, Proof> = { code: "code", device: "device", people: "people" };
/** g(topic)(id, title, advice, why, "s code", { … }). The letters are the evidence and what it takes to check it. */
export const g = (topic: Topic) => (id: string, title: string, advice: string, why: string, kind: string, { avoid, rn, refs, rules, on = BOTH, tags = "" }: Rest = {}): Guide => {
  const [e, p] = kind.split(" ");
  return { id, topic, title, advice, why, evidence: EV[e], proof: PR[p], platforms: on, ...(avoid ? { avoid } : {}), ...(rn ? { how: { "react-native": rn } } : {}), ...(refs ? { refs } : {}), ...(rules ? { rules } : {}), tags: [...id.split("-"), ...tags.split(" ")].filter(Boolean) };
};
