import type { Metadata } from "next";
import { Frameworks } from "@/views/codebase";

export const metadata: Metadata = { title: "Supported frameworks", description: "Next.js, Vite and other React setups." };
export default function Page() { return <Frameworks />; }
