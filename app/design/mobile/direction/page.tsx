import type { Metadata } from "next";
import { MobileDirection } from "@/views/mobile";

export const metadata: Metadata = { title: "Find a direction for a mobile app", description: "Describe the app and the screen, and get a look, a structure and a theme for React Native." };
export default function Page() { return <MobileDirection />; }
