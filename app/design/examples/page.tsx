import type { Metadata } from "next";
import { Examples } from "@/views/design";

export const metadata: Metadata = { title: "Before and after", description: "Small improvements to pages that already work." };
export default function Page() { return <Examples />; }
