// A live example of each general component, and the code to copy.
// In code, LABEL is filled with the words from the page.
import type { ReactNode } from "react";
import type { GeneralId } from "./general";
import { Opens, Pages } from "./demo-parts";
import { ToggleButton } from "./components/actions/toggle-button/toggle-button";
import { SegmentedControl } from "./components/actions/segmented-control/segmented-control";
import { ButtonGroup } from "./components/actions/button-group/button-group";
import { SplitButton } from "./components/actions/split-button/split-button";
import { Textarea } from "./components/forms/textarea/textarea";
import { Select } from "./components/forms/select/select";
import { Combobox } from "./components/forms/combobox/combobox";
import { Checkbox } from "./components/forms/checkbox/checkbox";
import { RadioGroup } from "./components/forms/radio-group/radio-group";
import { Switch } from "./components/forms/switch/switch";
import { Slider } from "./components/forms/slider/slider";
import { NumberField } from "./components/forms/number-field/number-field";
import { PasswordField } from "./components/forms/password-field/password-field";
import { CodeField } from "./components/forms/code-field/code-field";
import { DateField } from "./components/forms/date-field/date-field";
import { Calendar } from "./components/forms/calendar/calendar";
import { FileDrop } from "./components/forms/file-drop/file-drop";
import { Rating } from "./components/forms/rating/rating";
import { TagField } from "./components/forms/tag-field/tag-field";
import { Badge } from "./components/display/badge/badge";
import { Avatar } from "./components/display/avatar/avatar";
import { AvatarGroup } from "./components/display/avatar-group/avatar-group";
import { Card } from "./components/display/card/card";
import { Table } from "./components/display/table/table";
import { List } from "./components/display/list/list";
import { Stat } from "./components/display/stat/stat";
import { KeyHint } from "./components/display/key-hint/key-hint";
import { Progress } from "./components/display/progress/progress";
import { Spinner } from "./components/display/spinner/spinner";
import { Skeleton } from "./components/display/skeleton/skeleton";
import { Divider } from "./components/display/divider/divider";
import { EmptyState } from "./components/display/empty-state/empty-state";
import { Timeline } from "./components/display/timeline/timeline";
import { CodeBlock } from "./components/display/code-block/code-block";
import { Tabs } from "./components/navigation/tabs/tabs";
import { Accordion } from "./components/navigation/accordion/accordion";
import { Breadcrumb } from "./components/navigation/breadcrumb/breadcrumb";
import { Navbar } from "./components/navigation/navbar/navbar";
import { SideNav } from "./components/navigation/side-nav/side-nav";
import { Steps } from "./components/navigation/steps/steps";
import { Link } from "./components/navigation/link/link";
import { CommandMenu } from "./components/navigation/command-menu/command-menu";
import { Carousel } from "./components/navigation/carousel/carousel";
import { Dialog } from "./components/overlays/dialog/dialog";
import { Drawer } from "./components/overlays/drawer/drawer";
import { Popover } from "./components/overlays/popover/popover";
import { Tooltip } from "./components/overlays/tooltip/tooltip";
import { Menu } from "./components/overlays/menu/menu";
import { ConfirmDialog } from "./components/overlays/confirm-dialog/confirm-dialog";
import { SolidButton } from "./components/buttons/solid-button/solid-button";
import { OutlineButton } from "./components/buttons/outline-button/outline-button";

export type Demo = {
  /** The words people can edit on the page. Leave out if there's no single one. */
  label?: string;
  note: string;
  /** How wide to show it. Leave out for its own width. */
  width?: number;
  render: (label: string) => ReactNode;
  /** A copy that's always open, for things that open over the page. */
  still?: (label: string) => ReactNode;
  /** True if it blocks the page while open, so the open copy is shown next to its button. */
  modal?: true;
  /** Shown above the settings, when they need explaining. */
  tip?: string;
  code: string;
};

const nothing = () => {};
/** Links in the examples shouldn't leave the page. */
const Stay = ({ children }: { children: ReactNode }) => <div onClickCapture={(e) => (e.target as Element).closest("a") && e.preventDefault()}>{children}</div>;
const wait = () => new Promise((resolve) => setTimeout(resolve, 900));
const steps = [{ title: "Details", text: "Who's coming" }, { title: "Payment", text: "Card or PayPal" }, { title: "Confirm", text: "Check and book" }];
const places = ["Bedok", "Bishan", "Bukit Timah", "Clementi", "Jurong East", "Orchard", "Punggol", "Tampines", "Toa Payoh", "Woodlands"];
const commands = [
  { label: "Classes", group: "Go to", onChoose: nothing, words: "courses lessons" }, { label: "Bookings", group: "Go to", onChoose: nothing }, { label: "Settings", group: "Go to", onChoose: nothing, words: "account profile" },
  { label: "Add a class", group: "Do", onChoose: nothing, hint: "N" }, { label: "Invite a teacher", group: "Do", onChoose: nothing },
];
const slide = (colour: string, words: string) => <div style={{ display: "grid", placeItems: "center", height: 200, background: colour, color: "#18181B", fontSize: 18, fontWeight: 550 }}>{words}</div>;
const settle = { position: "static", margin: 0, width: "100%", maxWidth: "100%", animation: "none" } as const;

export const demos: Record<GeneralId, Demo> = {
  "toggle-button": { tip: "These set how it looks when it's off.",
    label: "Vegetarian", note: "Stays on or off.", render: (l) => <ToggleButton>{l}</ToggleButton>,
    code: `<ToggleButton onChange={(on) => filter({ vegetarian: on })}>\n  LABEL\n</ToggleButton>`,
  },
  "segmented-control": {
    note: "One choice is always on.", render: () => <SegmentedControl label="Show by" name="demo-view" defaultValue="week" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />,
    code: `<SegmentedControl\n  label="Show by"\n  name="view"\n  defaultValue="week"\n  options={[\n    { value: "day", label: "Day" },\n    { value: "week", label: "Week" },\n    { value: "month", label: "Month" },\n  ]}\n  onChange={setView}\n/>`,
  },
  "button-group": {
    note: "Joins buttons that belong together.", render: () => <ButtonGroup label="Changes"><button type="button">Undo</button><button type="button">Redo</button><button type="button">Reset</button></ButtonGroup>,
    code: `<ButtonGroup label="Changes">\n  <button type="button" onClick={undo}>Undo</button>\n  <button type="button" onClick={redo}>Redo</button>\n  <button type="button" onClick={reset}>Reset</button>\n</ButtonGroup>`,
  },
  "split-button": {
    label: "Publish", note: "A main action with others behind it.", render: (l) => <SplitButton options={[{ label: "Save as draft", onChoose: nothing }, { label: "Publish later", onChoose: nothing }]}>{l}</SplitButton>,
    code: `<SplitButton\n  onClick={publish}\n  options={[\n    { label: "Save as draft", onChoose: saveDraft },\n    { label: "Publish later", onChoose: schedule },\n  ]}\n>\n  LABEL\n</SplitButton>`,
  },

  textarea: { label: "Message", note: "Several lines of text.", width: 340, render: (l) => <Textarea label={l} hint="We reply within a day." placeholder="What would you like to know?" />, code: `<Textarea label=LABEL name="message" hint="We reply within a day." required />` },
  select: {
    label: "Class size", note: "One choice from a list.", width: 340, render: (l) => <Select label={l} placeholder="Choose one" options={[{ value: "s", label: "Up to 4 people" }, { value: "m", label: "5 to 10 people" }, { value: "l", label: "More than 10" }]} />,
    code: `<Select\n  label=LABEL\n  name="size"\n  placeholder="Choose one"\n  options={[\n    { value: "s", label: "Up to 4 people" },\n    { value: "m", label: "5 to 10 people" },\n    { value: "l", label: "More than 10" },\n  ]}\n/>`,
  },
  combobox: { label: "Nearest station", note: "A list you can search.", width: 340, render: (l) => <Combobox label={l} options={places} placeholder="Start typing" />, code: `<Combobox label=LABEL name="station" options={stations} placeholder="Start typing" />` },
  checkbox: { tip: "color is the box when it's ticked. background-color is the box when it's empty.", label: "Bring a friend", note: "Yes or no, or pick several.", render: (l) => <Checkbox label={l} hint="Your second place is half price." defaultChecked />, code: `<Checkbox label=LABEL name="friend" hint="Your second place is half price." />` },
  "radio-group": { tip: "color changes the words and the chosen dot.",
    label: "How should we send it?", note: "One choice, all in view.", render: (l) => <RadioGroup label={l} name="demo-delivery" defaultValue="post" options={[{ value: "post", label: "By post", hint: "3 to 5 days, free" }, { value: "courier", label: "By courier", hint: "Tomorrow, $12" }]} />,
    code: `<RadioGroup\n  label=LABEL\n  name="delivery"\n  defaultValue="post"\n  options={[\n    { value: "post", label: "By post", hint: "3 to 5 days, free" },\n    { value: "courier", label: "By courier", hint: "Tomorrow, $12" },\n  ]}\n/>`,
  },
  switch: { tip: "color is the switch when it's on. background-color is the switch when it's off.", label: "Class reminders", note: "On or off, straight away.", width: 340, render: (l) => <Switch label={l} hint="An email the day before." defaultChecked />, code: `<Switch\n  label=LABEL\n  hint="An email the day before."\n  checked={reminders}\n  onChange={(e) => setReminders(e.target.checked)}\n/>` },
  slider: { tip: "color is the filled part and the handle.", label: "Highest price", note: "A rough amount, by dragging.", width: 340, render: (l) => <Slider label={l} defaultValue={48} max={120} format={(n) => `$${n}`} />, code: `<Slider label=LABEL max={120} defaultValue={48} format={(n) => \`$\${n}\`} onChange={setPrice} />` },
  "number-field": { label: "Guests", note: "Exact numbers, with buttons.", render: (l) => <NumberField label={l} defaultValue={2} min={1} max={12} />, code: `<NumberField label=LABEL name="guests" defaultValue={2} min={1} max={12} />` },
  "password-field": { label: "Password", note: "Hides or shows what you type.", width: 340, render: (l) => <PasswordField label={l} hint="At least 12 characters." autoComplete="off" />, code: `<PasswordField label=LABEL name="password" autoComplete="new-password" hint="At least 12 characters." />` },
  "code-field": { label: "Code from your email", note: "For short one-time codes.", render: (l) => <CodeField label={l} />, code: `<CodeField label=LABEL onDone={checkCode} />` },
  "date-field": { label: "Pickup date", note: "Type or pick one date.", width: 340, render: (l) => <DateField label={l} defaultValue="2027-01-16" />, code: `<DateField label=LABEL name="pickup" min="2027-01-01" />` },
  calendar: { note: "A whole month to pick from.", render: () => <Calendar defaultValue="2027-01-16" />, code: `<Calendar min="2027-01-01" max="2027-03-31" onChange={setDate} />` },
  "file-drop": { label: "Add photos", note: "Drop files or choose them.", width: 380, render: (l) => <FileDrop label={l} multiple accept="image/*" hint="Drop them here, or click to choose." />, code: `<FileDrop label=LABEL accept="image/*" multiple onFiles={setPhotos} />` },
  rating: { label: "How was the class?", note: "A score in stars.", render: (l) => <Rating label={l} name="demo-rating" defaultValue={4} />, code: `<Rating label=LABEL name="rating" onChange={setRating} />` },
  "tag-field": { label: "Topics", note: "Several short answers.", width: 340, render: (l) => <TagField label={l} defaultValue={["Pottery", "Glazing"]} />, code: `<TagField label=LABEL name="topics" defaultValue={["Pottery"]} onChange={setTopics} />` },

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

  tabs: {
    note: "One part of a page at a time.", width: 420, render: () => <Tabs label="About the class" tabs={[{ id: "about", label: "About", content: <p>Two hours at the wheel, for beginners. Wear something you don't mind getting messy.</p> }, { id: "place", label: "Location", content: <p>Mill Lane Studio, next to the library.</p> }, { id: "reviews", label: "Reviews", content: <p>No reviews yet.</p> }]} />,
    code: `<Tabs\n  label="About the class"\n  tabs={[\n    { id: "about", label: "About", content: <About /> },\n    { id: "place", label: "Location", content: <Location /> },\n    { id: "reviews", label: "Reviews", content: <Reviews /> },\n  ]}\n/>`,
  },
  accordion: {
    note: "Headings that open to show more.", width: 440, render: () => <Accordion items={[{ title: "Do I need any experience?", content: <p>No. The first half hour covers the basics.</p>, open: true }, { title: "Can I bring a child?", content: <p>Yes, from age eight, with an adult.</p> }, { title: "What if I need to cancel?", content: <p>Tell us two days before for a full refund.</p> }]} />,
    code: `<Accordion\n  items={[\n    { title: "Do I need any experience?", content: <p>No. The first half hour covers the basics.</p>, open: true },\n    { title: "Can I bring a child?", content: <p>Yes, from age eight, with an adult.</p> },\n  ]}\n/>`,
  },
  breadcrumb: { note: "Where this page sits.", render: () => <Stay><Breadcrumb items={[{ label: "Classes", href: "#classes" }, { label: "Ceramics", href: "#ceramics" }, { label: "Saturday pottery" }]} /></Stay>, code: `<Breadcrumb\n  items={[\n    { label: "Classes", href: "/classes" },\n    { label: "Ceramics", href: "/classes/ceramics" },\n    { label: "Saturday pottery" },\n  ]}\n/>` },
  pagination: { note: "A long list, page by page.", width: 520, render: () => <Pages />, code: `<Pagination page={page} pages={12} href={(n) => \`/orders?page=\${n}\`} />` },
  navbar: {
    label: "Mill Lane", note: "The bar at the top of a site.", width: 720, render: (l) => <Stay><Navbar brand={l} links={[{ label: "Classes", href: "#classes", current: true }, { label: "Teachers", href: "#teachers" }, { label: "Visit", href: "#visit" }]} action={<SolidButton>Book</SolidButton>} /></Stay>,
    code: `<Navbar\n  brand=LABEL\n  links={[\n    { label: "Classes", href: "/classes", current: true },\n    { label: "Teachers", href: "/teachers" },\n    { label: "Visit", href: "/visit" },\n  ]}\n  action={<SolidButton onClick={book}>Book</SolidButton>}\n/>`,
  },
  "side-nav": {
    note: "Pages down the side, in groups.", render: () => <Stay><SideNav label="Settings" groups={[{ title: "You", links: [{ label: "Profile", href: "#profile", current: true }, { label: "Notifications", href: "#notifications" }] }, { title: "Studio", links: [{ label: "Teachers", href: "#teachers" }, { label: "Payments", href: "#payments" }] }]} /></Stay>,
    code: `<SideNav\n  label="Settings"\n  groups={[\n    { title: "You", links: [{ label: "Profile", href: "/settings", current: true }] },\n    { title: "Studio", links: [{ label: "Payments", href: "/settings/payments" }] },\n  ]}\n/>`,
  },
  steps: { note: "How far along people are.", width: 560, render: () => <Steps steps={steps} current={2} />, code: `<Steps\n  current={2}\n  steps={[\n    { title: "Details", text: "Who's coming" },\n    { title: "Payment", text: "Card or PayPal" },\n    { title: "Confirm", text: "Check and book" },\n  ]}\n/>` },
  link: { label: "refund rules", note: "Goes to another page.", width: 340, render: (l) => <Stay><p>You can cancel up to two days before. Read the <Link href="#refunds" newTab>{l}</Link> first.</p></Stay>, code: `<Link href="/refunds" newTab>LABEL</Link>` },
  "command-menu": {
    note: "Go anywhere from the keyboard.", modal: true, width: 440,
    render: () => <Opens button="Open the command menu">{(open, close) => <CommandMenu open={open} onClose={close} items={commands} placeholder="Where to?" />}</Opens>,
    still: () => <dialog open className="bk-command-menu" style={settle}><input readOnly placeholder="Where to?" aria-label="Where to?" /><div className="bk-command-menu-list"><p>Go to</p>{commands.slice(0, 3).map((c, i) => <div key={c.label} role="option" aria-selected={i === 0}>{c.label}</div>)}</div></dialog>,
    code: `<CommandMenu\n  open={open}\n  onClose={() => setOpen(false)}\n  placeholder="Where to?"\n  items={[\n    { label: "Bookings", group: "Go to", onChoose: () => router.push("/bookings") },\n    { label: "Add a class", group: "Do", hint: "N", onChoose: addClass },\n  ]}\n/>`,
  },
  carousel: { note: "One slide at a time.", width: 420, render: () => <Carousel label="Photos of the studio">{slide("#DDE6F2", "The wheels")}{slide("#E3EBDD", "The kiln")}{slide("#EADFEA", "The garden")}</Carousel>, code: `<Carousel label="Photos of the studio">\n  {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}\n</Carousel>` },

  dialog: {
    label: "Edit your booking", note: "A short task over the page.", modal: true, width: 420,
    render: (l) => <Opens button="Open the dialog">{(open, close) => <Dialog open={open} onClose={close} title={l} footer={<><OutlineButton onClick={close}>Cancel</OutlineButton><SolidButton onClick={close}>Save</SolidButton></>}><NumberField label="Guests" defaultValue={2} min={1} max={12} /></Dialog>}</Opens>,
    still: (l) => <dialog open className="bk-dialog" style={settle}><div className="bk-dialog-box"><h2>{l}</h2><span className="bk-dialog-close" style={{ textAlign: "center", lineHeight: "36px" }}>×</span><div className="bk-dialog-body">Change how many people are coming.</div><div className="bk-dialog-foot"><OutlineButton>Cancel</OutlineButton><SolidButton>Save</SolidButton></div></div></dialog>,
    code: `const [open, setOpen] = useState(false);\n\n<button onClick={() => setOpen(true)}>Edit</button>\n<Dialog\n  open={open}\n  onClose={() => setOpen(false)}\n  title=LABEL\n  footer={<SolidButton onClick={save}>Save</SolidButton>}\n>\n  <NumberField label="Guests" name="guests" min={1} max={12} />\n</Dialog>`,
  },
  drawer: {
    label: "Filters", note: "A panel from the side.", modal: true, width: 320,
    render: (l) => <Opens button="Open the drawer">{(open, close) => <Drawer open={open} onClose={close} title={l} footer={<SolidButton onClick={close}>Show classes</SolidButton>}><div style={{ display: "grid", gap: 14 }}><Checkbox label="Weekends only" defaultChecked /><Checkbox label="Good for beginners" /><Slider label="Highest price" defaultValue={48} max={120} format={(n) => `$${n}`} /></div></Drawer>}</Opens>,
    still: (l) => <dialog open className="bk-drawer" style={{ ...settle, height: "auto" }}><div className="bk-drawer-box"><div className="bk-drawer-top"><h2>{l}</h2></div><div className="bk-drawer-body"><Checkbox label="Weekends only" defaultChecked /></div><div className="bk-drawer-foot"><SolidButton>Show classes</SolidButton></div></div></dialog>,
    code: `<Drawer\n  open={open}\n  onClose={() => setOpen(false)}\n  title=LABEL\n  footer={<SolidButton onClick={apply}>Show classes</SolidButton>}\n>\n  <Checkbox label="Weekends only" name="weekends" />\n</Drawer>`,
  },
  popover: { tip: "Open it first. It stays open while you change things here.",
    label: "Share", note: "A small box next to a button.", render: (l) => <Popover button={l}><p style={{ marginBottom: 12 }}>Anyone with the link can see this class.</p><Switch label="Allow bookings" defaultChecked /></Popover>,
    still: () => <div className="bk-popover" style={{ position: "static" }}>Anyone with the link can see this class.</div>,
    code: `<Popover button=LABEL>\n  <Switch label="Allow bookings" name="bookings" />\n</Popover>`,
  },
  tooltip: { tip: "Change something here, then point at the button to see it.",
    label: "Copies the link", note: "A few words when you point.", render: (l) => <Tooltip text={l}><OutlineButton>Point at me</OutlineButton></Tooltip>,
    still: (l) => <span className="bk-tooltip" data-open="" style={{ position: "static", transform: "none" }}>{l}</span>,
    code: `<Tooltip text=LABEL>\n  <button type="button" aria-label="Copy" onClick={copy}><CopyIcon /></button>\n</Tooltip>`,
  },
  menu: { tip: "Open it first. It stays open while you change things here.",
    label: "Options", note: "Actions behind one button.", render: (l) => <Menu button={l} items={[{ label: "Rename", onChoose: nothing }, { label: "Make a copy", onChoose: nothing }, { label: "Delete", onChoose: nothing, danger: true }]} />,
    still: () => <div className="bk-menu" style={{ position: "static" }}><button type="button">Rename</button><button type="button">Make a copy</button><button type="button" data-danger="">Delete</button></div>,
    code: `<Menu\n  button=LABEL\n  items={[\n    { label: "Rename", onChoose: rename },\n    { label: "Make a copy", onChoose: copy },\n    { label: "Delete", onChoose: remove, danger: true },\n  ]}\n/>`,
  },
  "confirm-dialog": {
    label: "Delete this class?", note: "Asks before it's too late.", modal: true, width: 400,
    render: (l) => <Opens button="Delete the class">{(open, close) => <ConfirmDialog open={open} onClose={close} onConfirm={wait} title={l} confirmText="Delete class" danger>Six people have booked. They'll get a refund and an email.</ConfirmDialog>}</Opens>,
    still: (l) => <dialog open className="bk-confirm-dialog" style={settle}><h2>{l}</h2><div>Six people have booked. They'll get a refund and an email.</div><footer><button type="button">Cancel</button><button type="button" data-main="" data-danger="">Delete class</button></footer></dialog>,
    code: `<ConfirmDialog\n  open={open}\n  onClose={() => setOpen(false)}\n  onConfirm={() => deleteClass(id)}\n  title=LABEL\n  confirmText="Delete class"\n  danger\n>\n  Six people have booked. They'll get a refund and an email.\n</ConfirmDialog>`,
  },
};
