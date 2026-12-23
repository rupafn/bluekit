import type { Metadata } from "next";
import { MobileApps } from "@/views/mobile";

export const metadata: Metadata = { title: "Design directions for 22 kinds of app", description: "What people come for, what comes first, and three looks for each kind of mobile app." };
export default function Page() { return <MobileApps />; }
