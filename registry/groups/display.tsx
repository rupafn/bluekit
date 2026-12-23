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
import { Grid } from "../components/display/grid/grid";
import { IconGrid } from "../components/display/icon-grid/icon-grid";
import { ArtGrid } from "../components/display/art-grid/art-grid";
import { LineGrid } from "../components/display/line-grid/line-grid";
import { PhotoGrid } from "../components/display/photo-grid/photo-grid";
import { StretchGrid } from "../components/display/stretch-grid/stretch-grid";
import { Bars, Chat, icons, Stack, Week } from "../grid-art";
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
  grid: {
    note: "Cells of different sizes, so the main thing stands out.", width: 660, tip: "Set wide and tall in the code to change how much room each cell takes.",
    render: () => <Grid items={[
      { title: "Bookings this week", text: "Saturday fills up first.", wide: 3, content: <Bars /> },
      { title: "Free places", text: "Next seven days", content: <strong style={big}>14</strong> },
      { title: "New glazes", tall: 2, image: pots[0] },
      { title: "Kiln", text: "Opens Friday at 9am", wide: 3, content: <Progress label="Cooling down" value={3} max={5} valueText="600°C" /> },
      { title: "Teachers", content: <AvatarGroup max={2} people={["Mei Tan", "Omar Aziz", "Lena Koch"].map((name) => ({ name }))} /> },
      { title: "Collect your work", text: "Shelves are cleared on the last day of each month.", wide: 2 },
    ]} />,
    code: `<Grid\n  items={[\n    { title: "Bookings this week", text: "Saturday fills up first.", wide: 3, content: <Chart /> },\n    { title: "Free places", text: "Next seven days", content: <strong>14</strong> },\n    { title: "New glazes", tall: 2, image: { src: "/vase.jpg", alt: "A round white vase" } },\n    { title: "Kiln", text: "Opens Friday at 9am", wide: 3 },\n    { title: "Teachers", content: <Teachers /> },\n    { title: "Collect your work", text: "Shelves are cleared on the last day of each month.", wide: 2 },\n  ]}\n/>`,
  },
};

const big = { fontSize: 34, fontWeight: 500, lineHeight: "38px", letterSpacing: "-0.03em" };
const grid = (id: string, name: string, note: string, render: () => ReactNode, code: string, tip?: string): Item => ({ id, name, note, tip, kind: "grid", width: 660, sample: { label: "" }, render, usage: () => code });
const included = [
  { icon: icons.wheel, title: "Your own wheel", text: "Eight wheels, so nobody waits for a turn." },
  { icon: icons.brush, title: "Glazing", text: "Choose from twelve colours on your second visit." },
  { icon: icons.flame, title: "Two firings", text: "We fire your work twice and tell you when it's ready." },
  { icon: icons.hand, title: "Small groups", text: "One teacher for every four people." },
  { icon: icons.clock, title: "Open studio", text: "Come back any weekday evening to practise." },
  { icon: icons.box, title: "Safe to post", text: "We can wrap your pots and send them to you." },
];
const grids: Item[] = [
  grid("icon-grid", "Icons", "Even cards, each with an icon.", () => <IconGrid items={included} />,
    `<IconGrid\n  columns={3}\n  items={[\n    { icon: <WheelIcon />, title: "Your own wheel", text: "Eight wheels, so nobody waits for a turn." },\n    { icon: <BrushIcon />, title: "Glazing", text: "Choose from twelve colours on your second visit." },\n    { icon: <FlameIcon />, title: "Two firings", text: "We fire your work twice and tell you when it's ready." },\n  ]}\n/>`),
  grid("art-grid", "Art", "A picture on a flat colour, with the words below.", () => <ArtGrid items={[
    { title: "Pick your day", text: "See every free place.", art: <Week /> }, { title: "Ask a teacher", text: "Get an answer the same day.", art: <Chat /> }, { title: "Keep a record", text: "Photos of all you've made.", art: <Stack photos={pots} /> },
  ]} />,
    `<ArtGrid\n  items={[\n    { title: "Pick your day", text: "See every free place.", tone: "blue", art: <Calendar /> },\n    { title: "Ask a teacher", text: "Get an answer the same day.", tone: "lilac", art: <Messages /> },\n    { title: "Keep a record", text: "Photos of all you've made.", tone: "green", art: <img src="/pots.png" alt="" /> },\n  ]}\n/>`, "Pick the art area, then change color to change the glow."),
  grid("line-grid", "Lines", "One block, split by thin lines.", () => <LineGrid items={[
    { title: "First class", value: "$48", text: "Clay and firing included" }, { title: "Length", value: "2 hours", text: "With a break for tea" }, { title: "Group", value: "8 people", text: "And two teachers" },
    { title: "Age", value: "8 and up", text: "Under 16s bring an adult" }, { title: "Ready in", value: "2 weeks", text: "We'll send a message" }, { title: "Cancel", value: "2 days", text: "Before, for a full refund" },
  ]} />,
    `<LineGrid\n  columns={3}\n  items={[\n    { title: "First class", value: "$48", text: "Clay and firing included" },\n    { title: "Length", value: "2 hours", text: "With a break for tea" },\n    { title: "Group", value: "8 people", text: "And two teachers" },\n  ]}\n/>`),
  grid("photo-grid", "Photos", "Pictures in mixed sizes, with no gaps.", () => <PhotoGrid photos={pots.map(({ src, alt, title }) => ({ src, alt, title }))} />,
    `const photos = [\n  { src: "/vase.jpg", alt: "A round white vase", title: "Speckled vase" },\n  …\n];\n\n<PhotoGrid photos={photos} />`),
  grid("stretch-grid", "Stretch", "The cell you point at gets more room.", () => <StretchGrid items={included.map(({ icon, title }, i) => ({ mark: icon, title, text: ["Eight in the room.", "Twelve colours.", "We do both for you.", "Four to a teacher.", "Any weekday evening.", "Wrapped and sent."][i] }))} />,
    `<StretchGrid\n  items={[\n    { mark: <WheelIcon />, title: "Your own wheel", text: "Eight in the room.", href: "/wheels" },\n    { mark: <BrushIcon />, title: "Glazing", text: "Twelve colours.", href: "/glazes" },\n    …\n  ]}\n/>`),
];
/** The other grids are kept apart, so the build can list them last. */
export const general = fromDemos(demos), moreGrids = grids;
export const items: Item[] = [...general, ...moreGrids];
