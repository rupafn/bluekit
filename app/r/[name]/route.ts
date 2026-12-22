import library from "@/packages/uiwise/src/library.json";
import { applyStyles, checkLine } from "@/packages/uiwise/src/styles.ts";
import { kinds, type KindId } from "@/registry/kinds";

const describe = (c: (typeof library.components)[number]) => ({
  name: c.id, type: "registry:component", title: `${c.name} ${library.kinds[c.kind as keyof typeof library.kinds].title.toLowerCase()}`, description: c.note,
});
/** shadcn only turns TypeScript into JavaScript for files marked registry:component. */
const files = ({ id, kind }: { id: string; kind: string }) => ["css", "tsx"].map((ext) => ({
  path: `registry/components/${kinds[kind as KindId].folder}/${id}/${id}.${ext}`, type: ext === "tsx" ? "registry:component" : "registry:file", target: `components/uiwise/${id}.${ext}`,
}));

/** /r/registry.json, and /r/solid-button.json?styles={"border-radius":"12px"} */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (name === "registry.json")
    return Response.json({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "uiwise", homepage: new URL(request.url).origin, items: library.components.map((c) => ({ ...describe(c), files: files(c) })) });

  const component = library.components.find((c) => `${c.id}.json` === name);
  if (!component) return Response.json({ error: `There is no "${name}" here.` }, { status: 404 });
  let styles: Record<string, string> = {};
  try {
    styles = JSON.parse(new URL(request.url).searchParams.get("styles") ?? "{}");
    for (const [property, value] of Object.entries(styles)) {
      const problem = checkLine(property, value);
      if (problem) throw new Error(problem);
    }
  } catch (error) {
    return Response.json({ error: error instanceof SyntaxError ? "styles must be JSON." : (error as Error).message }, { status: 400 });
  }
  const [css, tsx] = files(component);
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json", ...describe(component),
    files: [{ ...css, content: applyStyles(component.css, component.className, styles) }, { ...tsx, content: component.tsx }],
    docs: component.usage,
  });
}
