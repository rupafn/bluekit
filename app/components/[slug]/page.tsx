import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { kinds, type KindId } from "@/registry/kinds";
import { Component } from "@/views/component";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(kinds).map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return Object.hasOwn(kinds, slug) ? { title: kinds[slug as KindId].title, description: kinds[slug as KindId].about } : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!Object.hasOwn(kinds, slug)) notFound();
  return <Component kind={slug as KindId} />;
}
