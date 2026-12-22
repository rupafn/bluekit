import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { motion } from "@/packages/bluekit/src/motion.ts";
import { MotionDetail } from "@/views/motion";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => motion.find((m) => m.id === slug);
export const generateStaticParams = () => motion.map(({ id }) => ({ slug: id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = find((await params).slug);
  return item ? { title: `${item.title} animation`, description: item.about } : {};
}
export default async function Page({ params }: Props) {
  const item = find((await params).slug);
  if (!item) notFound();
  return <MotionDetail item={item} />;
}
