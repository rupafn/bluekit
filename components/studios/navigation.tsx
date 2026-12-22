"use client";

import { items } from "../../registry/groups/navigation";
import { Studio, type StudioProps } from "../studio";

export default function Group(props: Omit<StudioProps, "items">) { return <Studio {...props} items={items} />; }
