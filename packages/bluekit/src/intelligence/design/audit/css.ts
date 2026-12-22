export type Rule = Map<string, string>;
export type Styles = { vars: Map<string, string>; classes: Map<string, Rule> };

/** Reads variables and plain one-class rules, such as .title { color: … }. Anything more complex is left out, because we can't be sure when it applies. */
export function readCss(sources: string[]): Styles {
  const vars = new Map<string, string>(), classes = new Map<string, Rule>();
  for (const source of sources) {
    const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
    let depth = 0, start = 0, selector = "";
    // Only rules at the top level. Rules in @media depend on the screen.
    const outer: string[] = [];
    for (let i = 0; i < css.length; i++) {
      if (css[i] === "{") { if (depth === 0) { selector = css.slice(start, i).split(";").at(-1)!.trim(); start = i + 1; outer.push(selector); } depth++; }
      else if (css[i] === "}" && depth > 0) {
        depth--;
        if (depth) continue;
        const body = css.slice(start, i); start = i + 1;
        const theme = /^@theme\b/.test(selector);
        if (selector.startsWith("@") && !theme) continue;
        const lines = body.split(";").map((l) => l.match(/^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/)).filter((m) => m !== null);
        if (theme || /(^|,)\s*(:root|html|body)\s*(,|$)/.test(selector)) for (const m of lines) if (m[1].startsWith("--") && !vars.has(m[1])) vars.set(m[1], m[2]);
        for (const one of selector.split(",")) {
          const name = one.trim().match(/^\.([\w-]+)$/)?.[1];
          if (name) classes.set(name, new Map([...(classes.get(name) ?? []), ...lines.map((m) => [m[1], m[2]] as const)]));
        }
      }
    }
  }
  return { vars, classes };
}
