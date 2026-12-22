import type { Metadata } from "next";
import { Directions } from "@/views/design";

export const metadata: Metadata = { title: "Design directions", description: "A starting point for how a product should look and work." };
export default function Page() { return <Directions />; }
