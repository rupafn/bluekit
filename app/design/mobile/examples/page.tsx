import type { Metadata } from "next";
import { MobileExamples } from "@/views/mobile";

export const metadata: Metadata = { title: "Mobile screens, before and after", description: "React Native screens before and after, with what the audit finds in each." };
export default function Page() { return <MobileExamples />; }
