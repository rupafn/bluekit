import type { Metadata } from "next";
import { Guidelines } from "@/views/codebase";

export const metadata: Metadata = { title: "Architecture guidelines", description: "The patterns BlueKit knows and the rules it follows." };
export default function Page() { return <Guidelines />; }
