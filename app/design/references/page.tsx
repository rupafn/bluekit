import type { Metadata } from "next";
import { References } from "@/views/design";

export const metadata: Metadata = { title: "Research references", description: "The sources behind the design principles, and which are verified." };
export default function Page() { return <References />; }
