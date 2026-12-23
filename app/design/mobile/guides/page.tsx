import type { Metadata } from "next";
import { MobileGuides } from "@/views/mobile";

export const metadata: Metadata = { title: "Mobile design guides", description: "Type, colour, layout, navigation, touch, motion, accessibility and speed on iOS and Android." };
export default function Page() { return <MobileGuides />; }
