import type { Sample } from "./phone-data";

type Colours = Record<string, string>;
/** A phone drawn in HTML. It shows structure, and isn't running React Native. */
export function Phone({ look, colours: c, sample, tabs = [], label }: { look: string; colours: Colours; sample: Sample; tabs?: string[]; label: string }) {
  const style = Object.fromEntries(["background", "surface", "text", "textSecondary", "primary", "onPrimary", "primaryText", "divider", "border", "selected"].map((k) => [`--ph-${k}`, c[k]])) as React.CSSProperties;
  const pictures = look === "shop-window" || look === "map-and-sheet" || look === "picture-book";
  return (
    <div className="phone" data-look={look} style={style} role="img" aria-label={label}>
      <div className="phone-in" aria-hidden="true">
        <div className="phone-title">{sample.title}</div>
        <div className="phone-open">
          {pictures && <div className="phone-pic">{look === "map-and-sheet" ? "Your map" : "Your picture"}</div>}
          <div className="phone-what">{sample.open}</div><div className="phone-detail">{sample.detail}</div>
          <span className="phone-go">{sample.action}</span>
        </div>
        <div className="phone-rows">{sample.rows.map(([a, b]) => <div key={a}><span>{a}</span><small>{b}</small></div>)}</div>
        {tabs.length > 1 && <div className="phone-tabs">{tabs.slice(0, 5).map((t, i) => <span key={t} data-on={i === 0 || undefined}>{t}</span>)}</div>}
      </div>
    </div>
  );
}
