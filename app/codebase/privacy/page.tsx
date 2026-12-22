import type { Metadata } from "next";
import { Privacy } from "@/views/codebase";

export const metadata: Metadata = { title: "Approval and privacy", description: "What counts as a yes, and what BlueKit reads." };
export default function Page() { return <Privacy />; }
