"use client";

import { useMemo } from "react";
import { Code } from "./code";
import { loadSource, type Source } from "./source";

/** Files by name. The first one can come with the page, and the others load when they're opened. */
export function SourceCode({ files, first }: { files: { name: string; id: string; part: keyof Source }[]; first?: string }) {
  const tabs = useMemo(() => files.map(({ name, id, part }, i) => ({ name, code: i === 0 && first !== undefined ? first : () => loadSource(id).then((s) => s[part]) })), [files, first]);
  return <Code tabs={tabs} />;
}
