/* Orbital Watch: design system page (ES module entry for design-system/index.html).
 * Reads tokens/tokens.json at load and renders every group, so the page can't drift from the source.
 * Live values come from the CSS custom properties in tokens.css. */

const TOKENS_URL = new URL("../../tokens/tokens.json", import.meta.url);
const rootStyle = getComputedStyle(document.documentElement);
const cssValue = (name) => rootStyle.getPropertyValue("--" + name).trim();
const cssVar = (name) => "var(--" + name + ")";

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function mount(key, nodes) {
  const host = document.querySelector('[data-ds="' + key + '"]');
  if (host) host.replaceChildren(...nodes);
}
// "{c-signal}" -> "{c-signal} → #3dfc9b"; plain values are shown as written
function valueLabel(t) {
  if (!/\{[a-z0-9-]+\}/.test(t.value)) return t.value;
  const resolved = cssValue(t.name);
  return resolved && resolved !== t.value ? t.value + " → " + resolved : t.value;
}

function swatch(t, all) {
  const s = el("div", "ds-swatch");
  const chip = el("div", "ds-swatch-color");
  const fill = el("i");
  fill.style.background = cssVar(t.name);
  chip.append(fill);
  const meta = el("div", "ds-swatch-meta");
  meta.append(el("span", "ds-swatch-name", "--" + t.name), el("span", "ds-swatch-value", valueLabel(t)));
  if (all.has(t.name + "-rgb")) meta.append(el("span", "ds-swatch-value", "--" + t.name + "-rgb: " + cssValue(t.name + "-rgb")));
  if (t.description) meta.append(el("span", "ds-swatch-desc", t.description));
  s.append(chip, meta);
  return s;
}

function typeRow(t, sample, styles) {
  const row = el("div", "ds-type-row");
  const span = el("span", "ds-type-sample", sample);
  Object.assign(span.style, styles);
  row.append(el("span", "ds-type-label", "--" + t.name + " / " + t.value), span);
  return row;
}

function render(source) {
  const groups = new Map(source.groups.map((g) => [g.id, Object.entries(g.tokens).map(([name, t]) => ({ name, group: g.id, ...t }))]));
  const all = new Set([...groups.values()].flat().map((t) => t.name));
  const group = (id) => groups.get(id) || [];
  const notRgb = (t) => !t.name.endsWith("-rgb");

  // Colors: palette, semantic, status, weather, 3D scene. "-rgb" twins are listed on their swatch.
  ["palette", "semantic", "status", "weather", "scene"].forEach((id) => mount(id, group(id).filter(notRgb).map((t) => swatch(t, all))));

  // Typography
  const typo = group("typography");
  const byPrefix = (p) => typo.filter((t) => t.name.startsWith(p));
  mount("font", typo.filter((t) => t.type === "font-family").map((t) => {
    const card = el("div", "ds-font-card");
    const caps = t.name === "font-condensed";
    const glyphs = el("div", "ds-font-card__glyphs" + (caps ? " ds-glyphs-caps" : ""), caps ? "TARGET LOCK" : "Aa 705.2 km");
    glyphs.style.fontFamily = cssVar(t.name);
    card.append(glyphs, el("span", "ds-font-card__name", "--" + t.name + " · " + t.value.split(",")[0].replace(/'/g, "")), el("span", "ds-font-card__use", t.description || ""));
    return card;
  }));
  mount("fs", byPrefix("fs-").map((t) => typeRow(t, t.description || "The quick brown fox", { fontSize: cssVar(t.name), fontFamily: cssVar("font-mono") })));
  mount("lh", byPrefix("lh-").map((t) => typeRow(t, (t.description || "Line height") + ". A second line shows the leading between rows of text.", { lineHeight: cssVar(t.name), maxWidth: "28ch" })));
  mount("font-weight", byPrefix("font-weight-").map((t) => typeRow(t, "LANDSAT 9 · 7.51 km/s", { fontWeight: cssVar(t.name), fontFamily: cssVar("font-mono") })));
  mount("ls", byPrefix("ls-").map((t) => typeRow(t, t.description || "LETTER SPACING", {
    letterSpacing: cssVar(t.name), fontFamily: cssVar("font-condensed"), fontWeight: cssVar("font-weight-semibold"), textTransform: "uppercase"
  })));

  // Spacing and radius
  mount("spacing", group("spacing").map((t) => {
    const row = el("div", "ds-space-row");
    const bar = el("span", "ds-space-bar");
    bar.style.width = cssVar(t.name);
    row.append(el("span", "ds-type-label", "--" + t.name + " / " + valueLabel(t)), bar);
    return row;
  }));
  mount("radius", group("radius").map((t) => {
    const sample = el("div", "ds-radius-sample");
    sample.style.borderRadius = cssVar(t.name);
    sample.title = t.description || "";
    sample.append(el("span", null, "--" + t.name + " / " + t.value));
    return sample;
  }));

  // Everything without a visual specimen: effects, layout, motion, plus any group added later
  const shown = new Set(["palette", "semantic", "status", "weather", "scene", "typography", "spacing", "radius"]);
  const rows = [];
  source.groups.filter((g) => !shown.has(g.id)).forEach((g) => {
    rows.push(el("div", "ds-token-group", g.title));
    group(g.id).forEach((t) => {
      const row = el("div", "ds-token-row");
      row.append(el("span", "ds-type-label", "--" + t.name), el("span", "ds-token-value", valueLabel(t)), el("span", "ds-token-desc", t.description || ""));
      rows.push(row);
    });
  });
  mount("other", rows);

  mount("media", (source.media || []).flatMap((m) => [
    el("div", "ds-token-group", m.id + " · @media " + m.query),
    ...Object.entries(m.tokens).map(([name, t]) => {
      const row = el("div", "ds-token-row");
      row.append(el("span", "ds-type-label", "--" + name), el("span", "ds-token-value", t.value), el("span", "ds-token-desc", "Base value: " + ([...groups.values()].flat().find((x) => x.name === name) || {}).value));
      return row;
    })
  ]));
}

// Specimen data colors: the cloud-cover ramp from the weather tokens, same math as the prototype
function paintSpecimens() {
  const ramp = ["color-wx-clear-rgb", "color-wx-partly-rgb", "color-wx-overcast-rgb"].map((n) => (cssValue(n) || "0, 0, 0").split(",").map(Number));
  const cloudColor = (pct) => {
    const t = Math.max(0, Math.min(1, pct / 100)) * 2, i = Math.min(1, Math.floor(t)), f = t - i;
    return "rgb(" + ramp[i].map((a, k) => Math.round(a + (ramp[i + 1][k] - a) * f)).join(",") + ")";
  };
  document.querySelectorAll("[data-cc]").forEach((n) => {
    const pct = Number(n.dataset.cc);
    n.style.background = cloudColor(pct);
    n.style.width = Math.max(4, pct) + "%";
  });
  document.querySelectorAll("[data-cc-stroke]").forEach((n) => {
    const pct = Number(n.dataset.ccStroke);
    n.style.stroke = cloudColor(pct);
    n.style.strokeDashoffset = String(169.6 * (1 - pct / 100));
  });
  const strip = document.querySelector("[data-ds-strip]");
  if (strip) strip.replaceChildren(...[8, 12, 22, 35, 51, 72, 88, 96, 90, 64, 40, 26].map((pct, k) => {
    const c = el("span", k > 8 ? "is-night" : null);
    c.style.background = cloudColor(pct);
    c.title = pct + "% cloud";
    return c;
  }));
}

paintSpecimens();
try {
  const res = await fetch(TOKENS_URL);
  if (!res.ok) throw new Error("HTTP " + res.status);
  render(await res.json());
} catch (err) {
  console.error("[OrbitalWatch] Couldn't load tokens/tokens.json:", err);
  document.querySelectorAll("[data-ds]").forEach((n) => {
    n.textContent = "Couldn't load tokens/tokens.json. Serve the site over HTTP (npm start) rather than opening the file directly.";
  });
}
