import type { Metadata } from "next";
import { BloomHome } from "@/views/bloom";

export const metadata: Metadata = { title: { absolute: "BlueKit Bloom" }, description: "Soft aesthetics. Serious engineering. Expressive React components, delicate motion and eight design directions for developers building with personality." };
export default function Page() { return <BloomHome />; }
