import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bloom } from "@/packages/bluekit/src/bloom.ts";
import { BloomDetail } from "@/views/bloom";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => bloom.find((m) => m.id === slug);
export const generateStaticParams = () => bloom.map(({ id }) => ({ slug: id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = find((await params).slug);
  return item ? { title: `${item.title}, from Bloom`, description: item.about } : {};
}
export default async function Page({ params }: Props) {
  const item = find((await params).slug);
  if (!item) notFound();
  return <BloomDetail item={item} />;
}
