import type { Metadata } from "next";
import { BloomBlocks } from "@/views/bloom";

export const metadata: Metadata = { title: "Bloom blocks", description: "Whole sections from BlueKit Bloom: a garden of tasks, a focus timer, an invitation, a portfolio and more, in eight sets of colours." };
export default function Page() { return <BloomBlocks />; }
