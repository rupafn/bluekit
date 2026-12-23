import type { Metadata } from "next";
import { BloomIllustrations } from "@/views/bloom";

export const metadata: Metadata = { title: "Bloom illustrations", description: "Twelve plants and four flowers, drawn by hand and traced into code, so they take your colours and can grow." };
export default function Page() { return <BloomIllustrations />; }
