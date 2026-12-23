import type { Metadata } from "next";
import { BlocksHome } from "@/views/blocks";

export const metadata: Metadata = { title: "Blocks", description: "Whole sections for React apps: sign-in, pricing, carts, settings and more. Try them, change them and add the ones you need." };
export default function Page() { return <BlocksHome />; }
