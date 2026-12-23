import type { Metadata } from "next";
import { MobileScreens } from "@/views/mobile";

export const metadata: Metadata = { title: "Design guidance for 22 kinds of screen", description: "Purpose, main action, order, states and mistakes for each kind of mobile screen." };
export default function Page() { return <MobileScreens />; }
