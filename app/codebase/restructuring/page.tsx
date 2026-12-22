import type { Metadata } from "next";
import { Restructuring } from "@/views/codebase";

export const metadata: Metadata = { title: "Restructuring preview", description: "See a plan before anything moves." };
export default function Page() { return <Restructuring />; }
