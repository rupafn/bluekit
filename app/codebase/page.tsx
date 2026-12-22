import type { Metadata } from "next";
import { CodebaseHome } from "@/views/codebase";

export const metadata: Metadata = { title: "Codebase intelligence", description: "See how a React project is organised, and tidy only what's worth it." };
export default function Page() { return <CodebaseHome />; }
