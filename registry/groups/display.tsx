import type { GeneralId } from "../general";
import { fromDemos, type Demo, type Item } from "../item";
import type { ReactNode } from "react";
import { pots } from "../pots";
import { Badge } from "../components/display/badge/badge";
import { Avatar } from "../components/display/avatar/avatar";
import { AvatarGroup } from "../components/display/avatar-group/avatar-group";
import { Card } from "../components/display/card/card";
import { Table } from "../components/display/table/table";
import { List } from "../components/display/list/list";
import { Stat } from "../components/display/stat/stat";
import { KeyHint } from "../components/display/key-hint/key-hint";
import { Progress } from "../components/display/progress/progress";
import { Spinner } from "../components/display/spinner/spinner";
import { Skeleton } from "../components/display/skeleton/skeleton";
import { Divider } from "../components/display/divider/divider";
import { EmptyState } from "../components/display/empty-state/empty-state";
import { Timeline } from "../components/display/timeline/timeline";
import { CodeBlock } from "../components/display/code-block/code-block";
import { SolidButton } from "../components/buttons/solid-button/solid-button";
import { OutlineButton } from "../components/buttons/outline-button/outline-button";

/** Links in the examples shouldn't leave the page. */
const Stay = ({ children }: { children: ReactNode }) => <div onClickCapture={(e) => (e.target as Element).closest("a") && e.preventDefault()}>{children}</div>;
const photos = pots.map(({ src, alt }) => <img key={src} src={src} alt={alt} draggable={false} />);

const demos: Partial<Record<GeneralId, Demo>> = {
  badge: {
    label: "Confirmed", note: "The state of something.", render: (l) => <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><Badge>{l}</Badge><Badge tone="success">Paid</Badge><Badge tone="warning">Due soon</Badge><Badge tone="error">Failed</Badge></span>,
    code: `<Badge>LABEL</Badge>\n<Badge tone="success">Paid</Badge>\n<Badge tone="warning">Due soon</Badge>\n<Badge tone="error">Failed</Badge>`,
  },
  avatar: { note: "A picture or initials.", render: () => <Avatar name="Mei Tan" size={56} />, code: `<Avatar name="Mei Tan" src={user.photo} />` },
  "avatar-group": { note: "Who's in something.", render: () => <AvatarGroup max={3} people={["Mei Tan", "Omar Aziz", "Lena Koch", "Raj Nair", "Ana Silva"].map((name) => ({ name }))} />, code: `<AvatarGroup people={guests} max={4} />` },
  card: {
    label: "Saturday pottery", note: "One thing, with a title and actions.", width: 320, render: (l) => <Card title={l} footer={<OutlineButton>See the class</OutlineButton>}>Two hours at the wheel. Clay, glaze and firing are included.</Card>,
    code: `<Card\n  title=LABEL\n  image={{ src: "/pottery.jpg", alt: "Hands shaping a bowl" }}\n  footer={<OutlineButton>See the class</OutlineButton>}\n>\n  Two hours at the wheel. Clay, glaze and firing are included.\n</Card>`,
  },
  table: {
    label: "January classes", note: "Rows and columns to compare.", width: 460,
    render: (l) => <Table caption={l} columns={[{ key: "name", label: "Class" }, { key: "day", label: "Day" }, { key: "price", label: "Price", number: true }]} rows={[{ name: "Pottery", day: "Saturday", price: "$48" }, { name: "Weaving", day: "Sunday", price: "$36" }, { name: "Printmaking", day: "Tuesday", price: "$110" }]} />,
    code: `<Table\n  caption=LABEL\n  columns={[\n    { key: "name", label: "Class" },\n    { key: "day", label: "Day" },\n    { key: "price", label: "Price", number: true },\n  ]}\n  rows={classes}\n/>`,
  },
  list: {
    note: "One row for each thing.", width: 380, render: () => <Stay><List items={[{ title: "Pottery", text: "Mill Lane Studio", before: <Avatar name="Mei Tan" />, after: "16 Jan", href: "#pottery" }, { title: "Weaving", text: "The Loft", before: <Avatar name="Omar Aziz" />, after: "24 Jan", href: "#weaving" }]} /></Stay>,
    code: `<List\n  items={bookings.map((b) => ({\n    title: b.name,\n    text: b.place,\n    after: b.date,\n    href: \`/bookings/\${b.id}\`,\n  }))}\n/>`,
  },
  stat: { label: "Bookings this week", note: "One number to check often.", render: (l) => <Stat label={l} value="248" change="32 more than last week" tone="good" />, code: `<Stat label=LABEL value={bookings} change="32 more than last week" tone="good" />` },
  "key-hint": { note: "Which keys to press.", render: () => <KeyHint keys={["Ctrl", "K"]} />, code: `<KeyHint keys={["Ctrl", "K"]} />` },
  progress: { tip: "color is the part that's done. background-color is the rest.", label: "Uploading photos", note: "How much is done.", width: 340, render: (l) => <Progress label={l} value={5} max={8} valueText="5 of 8" />, code: `<Progress label=LABEL value={done} max={photos.length} valueText={\`\${done} of \${photos.length}\`} />` },
  spinner: { label: "Finding classes", note: "Something is loading.", render: (l) => <Spinner label={l} showLabel />, code: `{loading && <Spinner label=LABEL showLabel />}` },
  skeleton: { tip: "color is the shapes.", note: "Holds a place while it loads.", width: 340, render: () => <Skeleton avatar lines={3} />, code: `{loading ? <Skeleton avatar lines={3} /> : <Profile user={user} />}` },
  divider: { label: "or", note: "A line between two parts.", width: 320, render: (l) => <Divider label={l} />, code: `<Divider label=LABEL />` },
  "empty-state": {
    label: "No bookings yet", note: "Nothing here, and what to do.", width: 400, render: (l) => <EmptyState title={l} action={<SolidButton>Find a class</SolidButton>}>Classes you book will show up here.</EmptyState>,
    code: `<EmptyState title=LABEL action={<SolidButton onClick={browse}>Find a class</SolidButton>}>\n  Classes you book will show up here.\n</EmptyState>`,
  },
  timeline: {
    note: "Things that happen in order.", width: 320, render: () => <Timeline items={[{ title: "Ordered", time: "Monday, 9:12am", done: true }, { title: "Sent", time: "Tuesday, 2:30pm", done: true }, { title: "Arriving", time: "Thursday, before noon" }]} />,
    code: `<Timeline\n  items={[\n    { title: "Ordered", time: "Monday, 9:12am", done: true },\n    { title: "Sent", time: "Tuesday, 2:30pm", done: true },\n    { title: "Arriving", time: "Thursday, before noon" },\n  ]}\n/>`,
  },
  "code-block": { label: "Terminal", note: "Code with a copy button.", width: 420, render: (l) => <CodeBlock title={l} code={"npm install\nnpm run dev"} />, code: `<CodeBlock title=LABEL code={"npm install\\nnpm run dev"} />` },
};

export const items: Item[] = fromDemos(demos);
