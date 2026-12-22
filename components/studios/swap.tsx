"use client";

import { items } from "../../registry/groups/swap";
import { Studio, type StudioProps } from "../studio";

export default function Group(props: Omit<StudioProps, "items">) { return <Studio {...props} items={items} />; }
