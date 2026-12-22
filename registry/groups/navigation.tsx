import type { GeneralId } from "../general";
import { fromDemos, type Demo, type Item } from "../item";
import type { ReactNode } from "react";
import { Opens, Pages } from "../demo-parts";
import { pots } from "../pots";
import { Tabs } from "../components/navigation/tabs/tabs";
import { Accordion } from "../components/navigation/accordion/accordion";
import { Breadcrumb } from "../components/navigation/breadcrumb/breadcrumb";
import { Navbar } from "../components/navigation/navbar/navbar";
import { SideNav } from "../components/navigation/side-nav/side-nav";
import { Steps } from "../components/navigation/steps/steps";
import { Link } from "../components/navigation/link/link";
import { CommandMenu } from "../components/navigation/command-menu/command-menu";
import { Carousel } from "../components/navigation/carousel/carousel";
import { SolidButton } from "../components/buttons/solid-button/solid-button";
import { DotsCarousel } from "../components/navigation/dots-carousel/dots-carousel";
import { ArrowsCarousel } from "../components/navigation/arrows-carousel/arrows-carousel";
import { StripCarousel } from "../components/navigation/strip-carousel/strip-carousel";
import { FanCarousel } from "../components/navigation/fan-carousel/fan-carousel";
import { CurvedCarousel } from "../components/navigation/curved-carousel/curved-carousel";

const nothing = () => {};
/** Links in the examples shouldn't leave the page. */
const Stay = ({ children }: { children: ReactNode }) => <div onClickCapture={(e) => (e.target as Element).closest("a") && e.preventDefault()}>{children}</div>;
const steps = [{ title: "Details", text: "Who's coming" }, { title: "Payment", text: "Card or PayPal" }, { title: "Confirm", text: "Check and book" }];
const commands = [
  { label: "Classes", group: "Go to", onChoose: nothing, words: "courses lessons" }, { label: "Bookings", group: "Go to", onChoose: nothing }, { label: "Settings", group: "Go to", onChoose: nothing, words: "account profile" },
  { label: "Add a class", group: "Do", onChoose: nothing, hint: "N" }, { label: "Invite a teacher", group: "Do", onChoose: nothing },
];
const photos = pots.map(({ src, alt }) => <img key={src} src={src} alt={alt} draggable={false} />);
const settle = { position: "static", margin: 0, width: "100%", maxWidth: "100%", animation: "none" } as const;

type SlideCarousel = typeof DotsCarousel;
/** Dots and Arrows take any children. */
const sliding = (id: string, name: string, note: string, tag: string, Carousel: SlideCarousel): Item => ({
  id, name, note, kind: "carousel", width: 420, sample: { label: "" },
  render: () => <Carousel label="Our pots">{photos}</Carousel>,
  usage: () => `<${tag} label="Our pots">\n  {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}\n</${tag}>`,
});
type PictureCarousel = typeof FanCarousel;
/** Strip, Fan and Curved take a list of pictures. */
const pictures = (id: string, name: string, note: string, tag: string, Carousel: PictureCarousel): Item => ({
  id, name, note, kind: "carousel", width: 560, sample: { label: "" },
  render: () => <Carousel label="Our pots" slides={pots} />,
  usage: () => `const pots = [\n  { src: "/vase.jpg", alt: "A round white vase", title: "Speckled vase", text: "Two stems are enough." },\n  …\n];\n\n<${tag} label="Our pots" slides={pots} />`,
});

const demos: Partial<Record<GeneralId, Demo>> = {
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
  carousel: { note: "One slide at a time, with Back and Next.", width: 420, render: () => <Carousel label="Our pots">{photos}</Carousel>, code: `<Carousel label="Our pots">\n  {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}\n</Carousel>` },
};

const styles: Item[] = [
  sliding("dots-carousel", "Dots", "A dot for each slide. The long one is where you are.", "DotsCarousel", DotsCarousel),
  sliding("arrows-carousel", "Arrows", "See-through arrows sit on the picture.", "ArrowsCarousel", ArrowsCarousel),
  pictures("strip-carousel", "Strip", "Every picture shows. The one you point at opens wide.", "StripCarousel", StripCarousel),
  pictures("fan-carousel", "Fan", "Cards on a wheel. Drag it round.", "FanCarousel", FanCarousel),
  pictures("curved-carousel", "Curved", "A wall of pictures that bends around you.", "CurvedCarousel", CurvedCarousel),
];
/** The other carousels are kept apart, so the build can list them last. */
export const general = fromDemos(demos), carousels = styles;
export const items: Item[] = [...general, ...carousels];
