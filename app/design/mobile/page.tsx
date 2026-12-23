import type { Metadata } from "next";
import { MobileHome } from "@/views/mobile";

export const metadata: Metadata = { title: "Design intelligence for mobile apps", description: "Design advice, themes and an audit for React Native and Expo apps, for coding agents." };
export default function Page() { return <MobileHome />; }
