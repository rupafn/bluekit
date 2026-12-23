import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { aesthetics } from "@/packages/bluekit/src/intelligence/bloom/index.ts";
import { BloomAesthetic } from "@/views/bloom-aesthetic";

type Props = { params: Promise<{ slug: string }> };
/** Each example brings its own components, so a page loads only the ones it shows. */
const specimens: Record<string, () => Promise<{ default: ComponentType }>> = {
  "soft-editorial": () => import("@/components/bloom/specimens/soft-editorial"), botanical: () => import("@/components/bloom/specimens/botanical"), coquette: () => import("@/components/bloom/specimens/coquette"), "vintage-journal": () => import("@/components/bloom/specimens/vintage-journal"),
  "quiet-luxury": () => import("@/components/bloom/specimens/quiet-luxury"), porcelain: () => import("@/components/bloom/specimens/porcelain"), "french-patisserie": () => import("@/components/bloom/specimens/french-patisserie"), "midnight-feminine": () => import("@/components/bloom/specimens/midnight-feminine"),
};
const find = (slug: string) => aesthetics.find((a) => a.id === slug);
export const generateStaticParams = () => aesthetics.map(({ id }) => ({ slug: id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const look = find((await params).slug); return look ? { title: `${look.name}, a Bloom aesthetic`, description: `${look.about} ${look.signature}` } : {}; }
export default async function Page({ params }: Props) {
  const look = find((await params).slug);
  if (!look) notFound();
  return <BloomAesthetic look={look} Specimen={(await specimens[look.id]()).default} />;
}
