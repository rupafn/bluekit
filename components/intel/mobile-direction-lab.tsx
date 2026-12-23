"use client";

import { useMemo, useState } from "react";
import { appCategories, looks } from "../../packages/bluekit/src/intelligence/mobile/directions.ts";
import { screens } from "../../packages/bluekit/src/intelligence/mobile/screens.ts";
import { getMobileDirection } from "../../packages/bluekit/src/intelligence/mobile/recommend.ts";
import { generateMobileTheme } from "../../packages/bluekit/src/intelligence/mobile/theme.ts";
import { Code } from "../code";
import { Lines } from "./direction-lab";
import { KIND_TO_SAMPLE } from "./phone-data";
import { Phone } from "./phone";

const START: [name: string, app: string, screen: string, objective: string, feel: string, colour: string][] = [["Goals app", "productivity", "today", "Go on with a goal after a break", "calm", "#3F5F4B"], ["Bank", "banking", "home", "", "", "#1D4ED8"], ["Phonics for age 4", "kids", "home", "", "playful", "#B3261E"], ["Recipes", "lifestyle", "detail", "", "", "#6B4A1E"]];
/** Describe an app, and see a direction with a drawn screen. It runs in the browser. */
export function MobileDirectionLab() {
  const [app, setApp] = useState(START[0][1]), [screen, setScreen] = useState(START[0][2]), [objective, setObjective] = useState(START[0][3]), [feel, setFeel] = useState(START[0][4]), [colour, setColour] = useState(START[0][5]), [own, setOwn] = useState(""), [dark, setDark] = useState(false);
  const pick = (f: () => void) => { f(); setOwn(""); };
  const result = useMemo(() => {
    try {
      const d = getMobileDirection({ framework: "react-native", appType: app, screenType: screen, objective, aesthetic: feel }), at = looks.find((l) => l.id === own) ?? looks.find((l) => l.id === (d.look as { id: string }).id)!;
      return { d, at, choices: [d.look as { id: string; name: string }, ...d.otherLooks] };
    } catch (error) { return { problem: (error as Error).message }; }
  }, [app, screen, objective, feel, own]);
  const theme = useMemo(() => { if (!result.at) return null; try { return generateMobileTheme({ brandColor: colour, scheme: result.at.scheme, typeDirection: result.at.type }); } catch { return null; } }, [colour, result.at]);
  const { d, at, choices } = result, kind = appCategories.find((c) => c.id === app)!;
  return (
    <div className="lab">
      <div className="lab-in">
        <div className="starts" role="group" aria-label="Examples">{START.map(([name, a, s, o, f, c]) => <button key={name} type="button" className="plain" aria-pressed={app === a && screen === s} onClick={() => pick(() => { setApp(a); setScreen(s); setObjective(o); setFeel(f); setColour(c); })}>{name}</button>)}</div>
        <label>Kind of app<select value={app} onChange={(e) => pick(() => setApp(e.target.value))}>{[...appCategories].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Screen<select value={screen} onChange={(e) => setScreen(e.target.value)}>{screens.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>What people want to do<input value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Optional" /></label>
        <label>How it should feel<input value={feel} onChange={(e) => pick(() => setFeel(e.target.value))} placeholder="Optional, such as calm or bold" /></label>
        <label>Brand colour<input value={colour} onChange={(e) => setColour(e.target.value)} aria-invalid={!theme} spellCheck={false} /></label>
        {!theme && <p className="bad" role="alert">Use a hex colour, such as #3F5F4B.</p>}
        <div><label className="tick"><input type="checkbox" checked={dark} onChange={() => setDark(!dark)} />Show dark mode</label></div>
      </div>
      <div className="lab-out">
        {d && at ? (
          <>
            <div className="phone-side">
              <div>
                {theme && <Phone look={at.id} colours={(dark ? theme.theme.dark : theme.theme.light) as Record<string, string>} sample={KIND_TO_SAMPLE(app)} tabs={kind.tabs} label={`A drawn example of ${at.name} for ${kind.name.toLowerCase()}`} />}
                <p className="soft">A simulation in HTML, with made-up content. It isn't running React Native, and uses a stand-in typeface.</p>
              </div>
              <div aria-live="polite">
                <div className="starts" role="group" aria-label="Looks">{choices!.map((c) => <button key={c.id} type="button" className="plain" aria-pressed={at.id === c.id} onClick={() => setOwn(c.id)}>{c.name}</button>)}</div>
                <h2>{at.name}</h2>
                <p>{at.feels} {at.shape}</p>
                <dl className="props">
                  <div><dt>What makes it yours</dt><dd>{at.signature}</dd></div>
                  <div><dt>Avoid</dt><dd>{at.avoid}</dd></div>
                  <div><dt>First on the screen</dt><dd><ol>{d.first.map((x) => <li key={x}>{x}</li>)}</ol></dd></div>
                  {d.screen && <div><dt>Main action</dt><dd>{d.screen.primaryAction}</dd></div>}
                  <div><dt>Can go</dt><dd><Lines of={d.canGo} /></dd></div>
                </dl>
              </div>
            </div>
            <dl className="props">
              <div><dt>Navigation</dt><dd>{d.navigation.pattern}</dd></div>
              <div><dt>Colour</dt><dd>{d.colour.advice}</dd></div>
              <div><dt>Type</dt><dd>{theme ? `${theme.typography.direction.name}. ${theme.typography.direction.why}` : ""}</dd></div>
              <div><dt>Movement</dt><dd>{d.motion.advice}</dd></div>
              <div><dt>Words</dt><dd>{d.tone}</dd></div>
              <div><dt>For everyone</dt><dd><Lines of={d.accessibility!.do.slice(0, 5)} /></dd></div>
              <div><dt>Also design</dt><dd>{d.states.map((s) => s.name).join(", ")}.</dd></div>
              <div><dt>When it's different</dt><dd>{d.exceptions}</dd></div>
            </dl>
            {theme && <details className="why"><summary>The theme, for React Native</summary><Code tabs={[{ name: "theme.ts", code: theme.code }]} />{theme.notes.length > 0 && <ul>{theme.notes.map((n) => <li key={n}>{n}</li>)}</ul>}</details>}
            <p className="soft">{d.evidence}</p>
          </>
        ) : <p className="bad" role="alert">{result.problem}</p>}
      </div>
    </div>
  );
}
