import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blocks } from "@/packages/bluekit/src/blocks.ts";
import { BlockDetail } from "@/views/blocks";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => blocks.find((b) => b.id === slug);
export const generateStaticParams = () => blocks.map(({ id }) => ({ slug: id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = find((await params).slug);
  return item ? { title: `${item.title} block`, description: item.about } : {};
}
export default async function Page({ params }: Props) {
  const item = find((await params).slug);
  if (!item) notFound();
  return <BlockDetail item={item} />;
}
