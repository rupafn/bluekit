import type { Metadata } from "next";
import { MobileAudit } from "@/views/mobile";

export const metadata: Metadata = { title: "Check a React Native screen", description: "Check React Native code for accessibility, touch targets, contrast and more, in your browser." };
export default function Page() { return <MobileAudit />; }
