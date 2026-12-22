import type { Metadata } from "next";
import { Audit } from "@/views/design";

export const metadata: Metadata = { title: "UI audit", description: "Check a React component for accessibility, usability and consistency." };
export default function Page() { return <Audit />; }
