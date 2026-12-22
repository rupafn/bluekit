import type { Metadata } from "next";
import { Workflows } from "@/views/codebase";

export const metadata: Metadata = { title: "Example workflows", description: "What to say to your agent, and what should happen." };
export default function Page() { return <Workflows />; }
