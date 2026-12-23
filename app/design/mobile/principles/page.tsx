import type { Metadata } from "next";
import { MobilePrinciples } from "@/views/mobile";

export const metadata: Metadata = { title: "Mobile design principles", description: "What design principles mean on a phone, how well each is supported, and when it does not apply." };
export default function Page() { return <MobilePrinciples />; }
