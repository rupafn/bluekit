import type { GeneralId } from "../general";
import { fromDemos, type Demo, type Item } from "../item";
import { ToggleButton } from "../components/actions/toggle-button/toggle-button";
import { SegmentedControl } from "../components/actions/segmented-control/segmented-control";
import { ButtonGroup } from "../components/actions/button-group/button-group";
import { SplitButton } from "../components/actions/split-button/split-button";

const nothing = () => {};

const demos: Partial<Record<GeneralId, Demo>> = {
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
};

export const items: Item[] = fromDemos(demos);
