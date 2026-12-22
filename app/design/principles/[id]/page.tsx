import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { principleById, principles } from "@/packages/bluekit/src/intelligence/design/principles.ts";
import { PrinciplePage } from "@/views/design";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => principles.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = principleById((await params).id);
  return p ? { title: p.name, description: p.summary } : {};
}
export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!principleById(id)) notFound();
  return <PrinciplePage id={id} />;
}
