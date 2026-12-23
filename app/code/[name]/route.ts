import { components } from "@/packages/bluekit/src/catalog.ts";
import { blocks, blockShared } from "@/packages/bluekit/src/blocks.ts";
import { bloom } from "@/packages/bluekit/src/bloom.ts";
import { motion } from "@/packages/bluekit/src/motion.ts";

/** The code shown on the site, one file for each component. All of them are made during the build, so opening one doesn't wake the server. */
export const dynamic = "force-static";
export const dynamicParams = false;
const all = new Map([
  ...[...components, ...motion, ...bloom, ...blocks].map(({ id, css, tsx, jsx }) => [id, { css, tsx, jsx }] as const),
  ...Object.entries(blockShared).map(([id, { tsx, jsx, css = "" }]) => [id, { css, tsx, jsx }] as const),
]);
export const generateStaticParams = () => [...all.keys()].map((id) => ({ name: `${id}.json` }));
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  return Response.json(all.get((await params).name.replace(/\.json$/, "")));
}
