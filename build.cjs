#!/usr/bin/env node
// Generates themes/brownie.json from the upstream Brownie palette.
// Source: https://github.com/gregadro/brownie-theme (MIT, Grega Drofenik)
// Usage: node build.cjs [--install]

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { base, flavors } = require("./vendor/palette.cjs");

const OUT = path.join(__dirname, "themes", "brownie.json");

// #rrggbb + alpha 0..1 -> #rrggbbaa
const alpha = (hex, value) =>
  hex +
  Math.round(value * 255)
    .toString(16)
    .padStart(2, "0");

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const channel = (n) => Math.round(n).toString(16).padStart(2, "0");

// Blends a color toward another; amount 0..1.
const mix = (hex, toward, amount) => {
  const from = rgb(hex);
  const to = rgb(toward);
  return (
    "#" + from.map((v, i) => channel(v + (to[i] - v) * amount)).join("")
  );
};

// A diagnostic-like color plus matching translucent background and border.
const tone = (name, color) => ({
  [name]: color,
  [`${name}.background`]: alpha(color, 0.12),
  [`${name}.border`]: alpha(color, 0.35),
});

const token = (color, fontStyle = null, fontWeight = null) => ({
  color,
  ...(fontStyle ? { font_style: fontStyle } : {}),
  ...(fontWeight ? { font_weight: fontWeight } : {}),
});

function themeStyle(p, type) {
  const dark = type === "dark";

  const ansi = {
    black: dark ? p.bgChrome : p.fg,
    red: p.red,
    green: p.green,
    yellow: p.yellow,
    blue: p.blue,
    magenta: p.magenta,
    cyan: p.cyan,
    white: dark ? p.fgMuted : p.fgSubtle,
  };
  const bright = {
    black: p.fgSubtle,
    red: p.num,
    green: p.str,
    yellow: p.type,
    blue: p.re,
    magenta: p.param,
    cyan: p.re,
    white: dark ? p.fg : p.fgMuted,
  };
  const terminal = Object.fromEntries(
    Object.keys(ansi).flatMap((key) => [
      [`terminal.ansi.${key}`, ansi[key]],
      [`terminal.ansi.bright_${key}`, bright[key]],
      [`terminal.ansi.dim_${key}`, mix(ansi[key], p.bg, 0.35)],
    ])
  );

  return {
    // surfaces
    background: p.bg,
    "surface.background": p.bgSide,
    "elevated_surface.background": p.bgWidget,
    "element.background": p.bgInput,
    "element.hover": p.selectionSoft,
    "element.active": p.selection,
    "element.selected": p.selection,
    "element.disabled": p.bgSide,
    "ghost_element.background": "#00000000",
    "ghost_element.hover": p.selectionSoft,
    "ghost_element.active": p.selection,
    "ghost_element.selected": p.selection,
    "ghost_element.disabled": p.bgSide,
    "drop_target.background": alpha(p.kw, 0.15),

    // text
    text: p.fg,
    "text.muted": p.fgMuted,
    "text.placeholder": p.fgSubtle,
    "text.disabled": alpha(p.fgSubtle, 0.6),
    "text.accent": p.kw,
    "link_text.hover": p.kw,

    // icons
    icon: p.fgMuted,
    "icon.muted": p.fgSubtle,
    "icon.disabled": alpha(p.fgSubtle, 0.6),
    "icon.placeholder": p.fgSubtle,
    "icon.accent": p.kw,

    // borders
    border: p.border,
    "border.variant": alpha(p.border, 0.8),
    "border.focused": p.kw,
    "border.selected": p.kw,
    "border.transparent": "#00000000",
    "border.disabled": alpha(p.border, 0.6),

    // chrome
    // Zed has no status-bar foreground, so Blondie uses a light chrome bar to
    // keep the dark text readable. Brownie keeps the upstream brown butter.
    "status_bar.background": dark ? p.status : p.bgChrome,
    "title_bar.background": p.bgChrome,
    "title_bar.inactive_background": p.bgChrome,
    "toolbar.background": p.bgChrome,
    "tab_bar.background": p.bgChrome,
    "tab.inactive_background": p.bgChrome,
    "tab.active_background": p.bg,
    "search.match_background": alpha(p.fn, 0.25),
    "search.active_match_background": alpha(p.fn, 0.45),
    "panel.background": p.bgSide,
    "panel.focused_border": null,
    "pane.focused_border": null,
    "panel.indent_guide": alpha(p.border, 0.9),
    "panel.indent_guide_active": alpha(p.kw, 0.5),
    "panel.indent_guide_hover": alpha(p.kw, 0.3),
    "scrollbar.thumb.background": alpha(p.fgSubtle, 0.2),
    "scrollbar.thumb.hover_background": alpha(p.fgSubtle, 0.35),
    "scrollbar.thumb.border": "#00000000",
    "scrollbar.track.background": "#00000000",
    "scrollbar.track.border": "#00000000",

    // editor
    "editor.foreground": p.fg,
    "editor.background": p.bg,
    "editor.gutter.background": p.bg,
    "editor.subheader.background": p.bgSide,
    "editor.active_line.background": p.bgLine,
    "editor.highlighted_line.background": p.bgLine,
    "editor.line_number": p.fgSubtle,
    "editor.active_line_number": p.kw,
    "editor.hover_line_number": p.fgMuted,
    "editor.invisible": alpha(p.fgSubtle, 0.35),
    "editor.wrap_guide": alpha(p.border, 0.5),
    "editor.active_wrap_guide": alpha(p.kw, 0.5),
    "editor.indent_guide": alpha(p.border, 0.9),
    "editor.indent_guide_active": alpha(p.kw, 0.5),
    "editor.document_highlight.read_background": alpha(p.kw, 0.16),
    "editor.document_highlight.write_background": alpha(p.fn, 0.22),
    "editor.document_highlight.bracket_background": alpha(p.kw, 0.18),

    // terminal
    "terminal.background": p.bgSide,
    "terminal.foreground": p.fg,
    "terminal.bright_foreground": p.fg,
    "terminal.dim_foreground": p.fgSubtle,
    "terminal.ansi.background": p.bgSide,
    ...terminal,

    // git
    "version_control.added": p.green,
    "version_control.modified": p.yellow,
    "version_control.deleted": p.red,
    "version_control.word_added": alpha(p.green, 0.35),
    "version_control.word_deleted": alpha(p.red, 0.35),
    "version_control.conflict_marker.ours": alpha(p.green, 0.12),
    "version_control.conflict_marker.theirs": alpha(p.blue, 0.12),

    // diagnostics and status
    ...tone("conflict", p.magenta),
    ...tone("created", p.green),
    ...tone("deleted", p.red),
    ...tone("error", p.red),
    ...tone("hidden", p.fgSubtle),
    ...tone("hint", p.green),
    ...tone("ignored", p.fgSubtle),
    ...tone("info", p.blue),
    ...tone("modified", p.yellow),
    ...tone("predictive", p.fgSubtle),
    ...tone("renamed", p.cyan),
    ...tone("success", p.green),
    ...tone("unreachable", p.fgSubtle),
    ...tone("warning", p.yellow),

    // collaboration cursors: one sprinkle of every flavor color
    players: [p.kw, p.fn, p.num, p.type, p.str, p.re, p.param, p.red].map(
      (color) => ({
        cursor: color,
        background: color,
        selection: alpha(color, 0.24),
      })
    ),

    syntax: {
      attribute: token(p.prop, "italic"),
      boolean: token(p.num),
      comment: token(p.comment, "italic"),
      "comment.doc": token(p.comment, "italic"),
      constant: token(p.num),
      constructor: token(p.type),
      embedded: token(p.fg),
      emphasis: token(p.param, "italic"),
      "emphasis.strong": token(p.type, null, 700),
      enum: token(p.type),
      function: token(p.fn),
      hint: token(p.fgSubtle),
      keyword: token(p.kw),
      label: token(p.fg),
      link_text: token(p.fn),
      link_uri: token(p.re),
      namespace: token(p.type),
      number: token(p.num),
      operator: token(p.punctuation),
      predictive: token(alpha(p.fgSubtle, 0.8), "italic"),
      preproc: token(p.kw),
      primary: token(p.fg),
      property: token(p.prop),
      punctuation: token(p.punctuation),
      "punctuation.bracket": token(p.punctuation),
      "punctuation.delimiter": token(p.punctuation),
      "punctuation.list_marker": token(p.kw),
      "punctuation.markup": token(p.fgSubtle),
      "punctuation.special": token(p.kw),
      selector: token(p.type),
      "selector.pseudo": token(p.re),
      string: token(p.str),
      "string.escape": token(p.re),
      "string.regex": token(p.re),
      "string.special": token(p.re),
      "string.special.symbol": token(p.num),
      tag: token(p.kw),
      "text.literal": token(p.str),
      title: token(p.fn, null, 700),
      type: token(p.type),
      variable: token(p.fg),
      "variable.parameter": token(p.param, "italic"),
      "variable.special": token(p.num, "italic"),
      variant: token(p.num),
      "diff.plus": token(p.green),
      "diff.minus": token(p.red),
    },
  };
}

// Brownie (dark) and Blondie (light) for every flavor, default flavor keeps
// the plain names. Mirrors the upstream VS Code build.
const variants = flavors.flatMap((flavor) =>
  ["dark", "light"].map((type) => {
    const family = type === "dark" ? "Brownie" : "Blondie";
    return {
      flavor,
      type,
      name: flavor.default ? family : `${family} ${flavor.title}`,
      p: { ...base[type], ...flavor[type] },
    };
  })
);

const family = {
  $schema: "https://zed.dev/schema/themes/v0.2.0.json",
  name: "Brownie",
  author: "Mamad Dehghan",
  themes: variants.map(({ name, type, p }) => ({
    name,
    appearance: type,
    style: themeStyle(p, type),
  })),
};

// --- self-check -----------------------------------------------------------

const HEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
const REQUIRED_STYLE = [
  "background",
  "text",
  "border",
  "editor.background",
  "editor.foreground",
  "panel.background",
  "status_bar.background",
];
const REQUIRED_SYNTAX = [
  "comment",
  "keyword",
  "string",
  "function",
  "type",
  "number",
  "variable",
  "property",
  "punctuation",
];

function check() {
  const errors = [];
  const names = new Set();

  if (family.themes.length !== variants.length) {
    errors.push(`expected ${variants.length} themes`);
  }

  for (const theme of family.themes) {
    if (names.has(theme.name)) errors.push(`duplicate theme name: ${theme.name}`);
    names.add(theme.name);
    if (!["dark", "light"].includes(theme.appearance)) {
      errors.push(`${theme.name}: bad appearance`);
    }
    for (const key of REQUIRED_STYLE) {
      if (theme.style[key] === undefined) {
        errors.push(`${theme.name}: missing style.${key}`);
      }
    }
    for (const key of REQUIRED_SYNTAX) {
      if (!theme.style.syntax[key]) {
        errors.push(`${theme.name}: missing syntax.${key}`);
      }
    }

    const walk = (value, where) => {
      if (typeof value === "string") {
        if (value.startsWith("#") && !HEX.test(value)) {
          errors.push(`${theme.name}: bad color at ${where}: ${value}`);
        }
      } else if (Array.isArray(value)) {
        value.forEach((item, i) => walk(item, `${where}[${i}]`));
      } else if (value && typeof value === "object") {
        for (const [key, item] of Object.entries(value)) {
          walk(item, `${where}.${key}`);
        }
      }
    };
    walk(theme.style, "style");
  }

  return errors;
}

const errors = check();
if (errors.length) {
  console.error("Theme check failed:\n  " + errors.join("\n  "));
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(family, null, 2) + "\n");
console.log(
  `Wrote ${path.relative(process.cwd(), OUT)} (${family.themes.length} themes, ${fs.statSync(OUT).size} bytes)`
);
for (const theme of family.themes) {
  console.log(`  ${theme.appearance.padEnd(5)} ${theme.name}`);
}

if (process.argv.includes("--install")) {
  const dir =
    process.platform === "win32"
      ? path.join(
          process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"),
          "Zed",
          "themes"
        )
      : path.join(os.homedir(), ".config", "zed", "themes");
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, "brownie.json");
  fs.copyFileSync(OUT, target);
  console.log(`Installed ${target}`);
}
