"use client";

import { items } from "../../registry/groups/display";
import { Studio, type StudioProps } from "../studio";

export default function Group(props: Omit<StudioProps, "items">) { return <Studio {...props} items={items} />; }
