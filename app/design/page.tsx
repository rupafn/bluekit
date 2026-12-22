import type { Metadata } from "next";
import { DesignHome } from "@/views/design";

export const metadata: Metadata = { title: "Design intelligence", description: "How BlueKit helps a coding agent decide, build and check an interface." };
export default function Page() { return <DesignHome />; }
