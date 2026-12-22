import type { GeneralId } from "../general";
import { fromDemos, type Demo, type Item } from "../item";
import { Opens } from "../demo-parts";
import { Checkbox } from "../components/forms/checkbox/checkbox";
import { Switch } from "../components/forms/switch/switch";
import { Slider } from "../components/forms/slider/slider";
import { NumberField } from "../components/forms/number-field/number-field";
import { Dialog } from "../components/overlays/dialog/dialog";
import { Drawer } from "../components/overlays/drawer/drawer";
import { Popover } from "../components/overlays/popover/popover";
import { Tooltip } from "../components/overlays/tooltip/tooltip";
import { Menu } from "../components/overlays/menu/menu";
import { ConfirmDialog } from "../components/overlays/confirm-dialog/confirm-dialog";
import { SolidButton } from "../components/buttons/solid-button/solid-button";
import { OutlineButton } from "../components/buttons/outline-button/outline-button";

const nothing = () => {};
const wait = () => new Promise((resolve) => setTimeout(resolve, 900));
const settle = { position: "static", margin: 0, width: "100%", maxWidth: "100%", animation: "none" } as const;

const demos: Partial<Record<GeneralId, Demo>> = {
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

export const items: Item[] = fromDemos(demos);
