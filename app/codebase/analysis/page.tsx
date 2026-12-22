import type { Metadata } from "next";
import { Analysis } from "@/views/codebase";

export const metadata: Metadata = { title: "Structure analysis", description: "Try the analysis on an example project." };
export default function Page() { return <Analysis />; }
