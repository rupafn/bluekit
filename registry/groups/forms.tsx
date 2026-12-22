import type { GeneralId } from "../general";
import { fromDemos, type Demo, type Item } from "../item";
import { pots } from "../pots";
import { Textarea } from "../components/forms/textarea/textarea";
import { Select } from "../components/forms/select/select";
import { Combobox } from "../components/forms/combobox/combobox";
import { Checkbox } from "../components/forms/checkbox/checkbox";
import { RadioGroup } from "../components/forms/radio-group/radio-group";
import { Switch } from "../components/forms/switch/switch";
import { Slider } from "../components/forms/slider/slider";
import { NumberField } from "../components/forms/number-field/number-field";
import { PasswordField } from "../components/forms/password-field/password-field";
import { CodeField } from "../components/forms/code-field/code-field";
import { DateField } from "../components/forms/date-field/date-field";
import { Calendar } from "../components/forms/calendar/calendar";
import { FileDrop } from "../components/forms/file-drop/file-drop";
import { Rating } from "../components/forms/rating/rating";
import { TagField } from "../components/forms/tag-field/tag-field";

const places = ["Bedok", "Bishan", "Bukit Timah", "Clementi", "Jurong East", "Orchard", "Punggol", "Tampines", "Toa Payoh", "Woodlands"];
const photos = pots.map(({ src, alt }) => <img key={src} src={src} alt={alt} draggable={false} />);

const demos: Partial<Record<GeneralId, Demo>> = {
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
};

export const items: Item[] = fromDemos(demos);
