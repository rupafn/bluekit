import type { Metadata } from "next";
import { Principles } from "@/views/design";

export const metadata: Metadata = { title: "Design principles", description: "25 design principles, with how strong the evidence is and where each one stops being useful." };
export default function Page() { return <Principles />; }
