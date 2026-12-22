import type { Metadata } from "next";
import { MotionHome } from "@/views/motion";

export const metadata: Metadata = { title: "Motion", description: "Interactive animations and visual effects for React applications. Copy, customise or generate them with your AI coding agent." };
export default function Page() { return <MotionHome />; }
