import type { Metadata } from "next";
import { MobileHabits } from "@/views/mobile";

export const metadata: Metadata = { title: "Habits that make apps look alike", description: "Patterns to question in mobile apps, why, and when each one is fine." };
export default function Page() { return <MobileHabits />; }
