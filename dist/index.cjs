"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ColorPalette: () => ColorPalette,
  generatePalette: () => generatePalette,
  resolveColorName: () => resolveColorName
});
module.exports = __toCommonJS(index_exports);

// src/ui/ColorPalette.tsx
var import_react2 = require("react");

// src/application/copy-hex.ts
async function copyHex(color, clipboard) {
  await clipboard.writeText(color.toHex());
}

// src/domain/color.ts
var DomainError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "DomainError";
  }
};
var HEX_RRGGBB = /^#[0-9A-Fa-f]{6}$/;
function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) {
    return { h: 0, s: 0, l };
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  switch (max) {
    case rn:
      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
      break;
    case gn:
      h = ((bn - rn) / d + 2) / 6;
      break;
    default:
      h = ((rn - gn) / d + 4) / 6;
      break;
  }
  return { h: h * 360, s, l };
}
function hue2rgb(p, q, t) {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}
function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const hn = (h % 360 + 360) % 360 / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255)
  };
}
var Color = class _Color {
  constructor(hex, rgb) {
    this.hex = hex;
    this.rgb = rgb;
  }
  static fromHex(input) {
    const trimmed = input.trim();
    if (!HEX_RRGGBB.test(trimmed)) {
      throw new DomainError(`Invalid hex: ${input}`);
    }
    const hex = trimmed.toUpperCase();
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return new _Color(hex, { r, g, b });
  }
  toHex() {
    return this.hex;
  }
  toRgb() {
    return { r: this.rgb.r, g: this.rgb.g, b: this.rgb.b };
  }
  toHsl() {
    return rgbToHsl(this.rgb.r, this.rgb.g, this.rgb.b);
  }
  equals(other) {
    return this.hex === other.hex;
  }
};

// src/domain/palette-size.ts
var PaletteSize = class _PaletteSize {
  constructor(value) {
    this.value = value;
  }
  static from(n) {
    if (n !== 2 && n !== 3 && n !== 4 && n !== 5) {
      throw new DomainError(`Invalid palette size: ${n}`);
    }
    return new _PaletteSize(n);
  }
};

// src/domain/harmony/complementary.ts
var COMPLEMENTARY_HUE_OFFSET = 180;
function colorFromHsl(h, s, l) {
  const { r, g, b } = hslToRgb(h, s, l);
  const toByte = (n) => n.toString(16).padStart(2, "0").toUpperCase();
  return Color.fromHex(`#${toByte(r)}${toByte(g)}${toByte(b)}`);
}
var complementaryStrategy = {
  id: "complementary",
  generate(base, size) {
    const n = size.value;
    const { h, s, l } = base.toHsl();
    const result = [base];
    for (let i = 1; i < n; i++) {
      const hueOffset = COMPLEMENTARY_HUE_OFFSET * i / (n - 1);
      const hue = ((h + hueOffset) % 360 + 360) % 360;
      result.push(colorFromHsl(hue, s, l));
    }
    return result;
  }
};

// src/domain/harmony/analogous.ts
var ANALOGOUS_HUE_STEP_DEG = 30;
function analogousHueOffsets(n) {
  const offsets = [0];
  let k = 1;
  while (offsets.length < n) {
    offsets.push(-k * ANALOGOUS_HUE_STEP_DEG);
    if (offsets.length < n) {
      offsets.push(k * ANALOGOUS_HUE_STEP_DEG);
    }
    k += 1;
  }
  return offsets;
}
function colorAtHue(base, hueOffsetDeg) {
  if (hueOffsetDeg === 0) {
    return base;
  }
  const { h, s, l } = base.toHsl();
  const hue = ((h + hueOffsetDeg) % 360 + 360) % 360;
  const { r, g, b } = hslToRgb(hue, s, l);
  const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  return Color.fromHex(hex);
}
var analogousStrategy = {
  id: "analogous",
  generate(base, size) {
    const offsets = analogousHueOffsets(size.value);
    return offsets.map((offset) => colorAtHue(base, offset));
  }
};

// src/domain/harmony/triadic.ts
var TRIADIC_HUE_STEP_DEG = 120;
var TRIADIC_LIGHTNESS_STEP = 0.12;
function clamp01(n) {
  return Math.min(1, Math.max(0, n));
}
function colorFromHsl2(h, s, l) {
  const { r, g, b } = hslToRgb(h, s, l);
  const toByte = (n) => n.toString(16).padStart(2, "0").toUpperCase();
  return Color.fromHex(`#${toByte(r)}${toByte(g)}${toByte(b)}`);
}
function hueAt(baseHue, offsetDeg) {
  return ((baseHue + offsetDeg) % 360 + 360) % 360;
}
var triadicStrategy = {
  id: "triadic",
  generate(base, size) {
    const n = size.value;
    const { h, s, l } = base.toHsl();
    const result = [base];
    if (n >= 2) {
      result.push(colorFromHsl2(hueAt(h, TRIADIC_HUE_STEP_DEG), s, l));
    }
    if (n >= 3) {
      result.push(colorFromHsl2(hueAt(h, 2 * TRIADIC_HUE_STEP_DEG), s, l));
    }
    if (n >= 4) {
      result.push(
        colorFromHsl2(
          hueAt(h, TRIADIC_HUE_STEP_DEG),
          s,
          clamp01(l - TRIADIC_LIGHTNESS_STEP)
        )
      );
    }
    if (n >= 5) {
      result.push(
        colorFromHsl2(
          hueAt(h, 2 * TRIADIC_HUE_STEP_DEG),
          s,
          clamp01(l + TRIADIC_LIGHTNESS_STEP)
        )
      );
    }
    return result;
  }
};

// src/domain/harmony/index.ts
var strategies = {
  complementary: complementaryStrategy,
  analogous: analogousStrategy,
  triadic: triadicStrategy
};
function generateHarmony(mode, base, size) {
  const strategy = strategies[mode];
  if (!strategy) {
    throw new DomainError(`Unknown harmony mode: ${mode}`);
  }
  return strategy.generate(base, size);
}

// src/application/generate-palette.ts
function generatePalette(baseHex, mode, sizeValue) {
  const base = Color.fromHex(baseHex);
  const size = PaletteSize.from(sizeValue);
  return generateHarmony(mode, base, size);
}

// src/domain/naming/css-named-colors.ts
var CSS_NAMED_COLORS = [
  { name: "aliceblue", hex: "#F0F8FF" },
  { name: "antiquewhite", hex: "#FAEBD7" },
  { name: "aqua", hex: "#00FFFF" },
  { name: "aquamarine", hex: "#7FFFD4" },
  { name: "azure", hex: "#F0FFFF" },
  { name: "beige", hex: "#F5F5DC" },
  { name: "bisque", hex: "#FFE4C4" },
  { name: "black", hex: "#000000" },
  { name: "blanchedalmond", hex: "#FFEBCD" },
  { name: "blue", hex: "#0000FF" },
  { name: "blueviolet", hex: "#8A2BE2" },
  { name: "brown", hex: "#A52A2A" },
  { name: "burlywood", hex: "#DEB887" },
  { name: "cadetblue", hex: "#5F9EA0" },
  { name: "chartreuse", hex: "#7FFF00" },
  { name: "chocolate", hex: "#D2691E" },
  { name: "coral", hex: "#FF7F50" },
  { name: "cornflowerblue", hex: "#6495ED" },
  { name: "cornsilk", hex: "#FFF8DC" },
  { name: "crimson", hex: "#DC143C" },
  { name: "cyan", hex: "#00FFFF" },
  { name: "darkblue", hex: "#00008B" },
  { name: "darkcyan", hex: "#008B8B" },
  { name: "darkgoldenrod", hex: "#B8860B" },
  { name: "darkgray", hex: "#A9A9A9" },
  { name: "darkgreen", hex: "#006400" },
  { name: "darkgrey", hex: "#A9A9A9" },
  { name: "darkkhaki", hex: "#BDB76B" },
  { name: "darkmagenta", hex: "#8B008B" },
  { name: "darkolivegreen", hex: "#556B2F" },
  { name: "darkorange", hex: "#FF8C00" },
  { name: "darkorchid", hex: "#9932CC" },
  { name: "darkred", hex: "#8B0000" },
  { name: "darksalmon", hex: "#E9967A" },
  { name: "darkseagreen", hex: "#8FBC8F" },
  { name: "darkslateblue", hex: "#483D8B" },
  { name: "darkslategray", hex: "#2F4F4F" },
  { name: "darkslategrey", hex: "#2F4F4F" },
  { name: "darkturquoise", hex: "#00CED1" },
  { name: "darkviolet", hex: "#9400D3" },
  { name: "deeppink", hex: "#FF1493" },
  { name: "deepskyblue", hex: "#00BFFF" },
  { name: "dimgray", hex: "#696969" },
  { name: "dimgrey", hex: "#696969" },
  { name: "dodgerblue", hex: "#1E90FF" },
  { name: "firebrick", hex: "#B22222" },
  { name: "floralwhite", hex: "#FFFAF0" },
  { name: "forestgreen", hex: "#228B22" },
  { name: "fuchsia", hex: "#FF00FF" },
  { name: "gainsboro", hex: "#DCDCDC" },
  { name: "ghostwhite", hex: "#F8F8FF" },
  { name: "gold", hex: "#FFD700" },
  { name: "goldenrod", hex: "#DAA520" },
  { name: "gray", hex: "#808080" },
  { name: "green", hex: "#008000" },
  { name: "greenyellow", hex: "#ADFF2F" },
  { name: "grey", hex: "#808080" },
  { name: "honeydew", hex: "#F0FFF0" },
  { name: "hotpink", hex: "#FF69B4" },
  { name: "indianred", hex: "#CD5C5C" },
  { name: "indigo", hex: "#4B0082" },
  { name: "ivory", hex: "#FFFFF0" },
  { name: "khaki", hex: "#F0E68C" },
  { name: "lavender", hex: "#E6E6FA" },
  { name: "lavenderblush", hex: "#FFF0F5" },
  { name: "lawngreen", hex: "#7CFC00" },
  { name: "lemonchiffon", hex: "#FFFACD" },
  { name: "lightblue", hex: "#ADD8E6" },
  { name: "lightcoral", hex: "#F08080" },
  { name: "lightcyan", hex: "#E0FFFF" },
  { name: "lightgoldenrodyellow", hex: "#FAFAD2" },
  { name: "lightgray", hex: "#D3D3D3" },
  { name: "lightgreen", hex: "#90EE90" },
  { name: "lightgrey", hex: "#D3D3D3" },
  { name: "lightpink", hex: "#FFB6C1" },
  { name: "lightsalmon", hex: "#FFA07A" },
  { name: "lightseagreen", hex: "#20B2AA" },
  { name: "lightskyblue", hex: "#87CEFA" },
  { name: "lightslategray", hex: "#778899" },
  { name: "lightslategrey", hex: "#778899" },
  { name: "lightsteelblue", hex: "#B0C4DE" },
  { name: "lightyellow", hex: "#FFFFE0" },
  { name: "lime", hex: "#00FF00" },
  { name: "limegreen", hex: "#32CD32" },
  { name: "linen", hex: "#FAF0E6" },
  { name: "magenta", hex: "#FF00FF" },
  { name: "maroon", hex: "#800000" },
  { name: "mediumaquamarine", hex: "#66CDAA" },
  { name: "mediumblue", hex: "#0000CD" },
  { name: "mediumorchid", hex: "#BA55D3" },
  { name: "mediumpurple", hex: "#9370DB" },
  { name: "mediumseagreen", hex: "#3CB371" },
  { name: "mediumslateblue", hex: "#7B68EE" },
  { name: "mediumspringgreen", hex: "#00FA9A" },
  { name: "mediumturquoise", hex: "#48D1CC" },
  { name: "mediumvioletred", hex: "#C71585" },
  { name: "midnightblue", hex: "#191970" },
  { name: "mintcream", hex: "#F5FFFA" },
  { name: "mistyrose", hex: "#FFE4E1" },
  { name: "moccasin", hex: "#FFE4B5" },
  { name: "navajowhite", hex: "#FFDEAD" },
  { name: "navy", hex: "#000080" },
  { name: "oldlace", hex: "#FDF5E6" },
  { name: "olive", hex: "#808000" },
  { name: "olivedrab", hex: "#6B8E23" },
  { name: "orange", hex: "#FFA500" },
  { name: "orangered", hex: "#FF4500" },
  { name: "orchid", hex: "#DA70D6" },
  { name: "palegoldenrod", hex: "#EEE8AA" },
  { name: "palegreen", hex: "#98FB98" },
  { name: "paleturquoise", hex: "#AFEEEE" },
  { name: "palevioletred", hex: "#DB7093" },
  { name: "papayawhip", hex: "#FFEFD5" },
  { name: "peachpuff", hex: "#FFDAB9" },
  { name: "peru", hex: "#CD853F" },
  { name: "pink", hex: "#FFC0CB" },
  { name: "plum", hex: "#DDA0DD" },
  { name: "powderblue", hex: "#B0E0E6" },
  { name: "purple", hex: "#800080" },
  { name: "rebeccapurple", hex: "#663399" },
  { name: "red", hex: "#FF0000" },
  { name: "rosybrown", hex: "#BC8F8F" },
  { name: "royalblue", hex: "#4169E1" },
  { name: "saddlebrown", hex: "#8B4513" },
  { name: "salmon", hex: "#FA8072" },
  { name: "sandybrown", hex: "#F4A460" },
  { name: "seagreen", hex: "#2E8B57" },
  { name: "seashell", hex: "#FFF5EE" },
  { name: "sienna", hex: "#A0522D" },
  { name: "silver", hex: "#C0C0C0" },
  { name: "skyblue", hex: "#87CEEB" },
  { name: "slateblue", hex: "#6A5ACD" },
  { name: "slategray", hex: "#708090" },
  { name: "slategrey", hex: "#708090" },
  { name: "snow", hex: "#FFFAFA" },
  { name: "springgreen", hex: "#00FF7F" },
  { name: "steelblue", hex: "#4682B4" },
  { name: "tan", hex: "#D2B48C" },
  { name: "teal", hex: "#008080" },
  { name: "thistle", hex: "#D8BFD8" },
  { name: "tomato", hex: "#FF6347" },
  { name: "turquoise", hex: "#40E0D0" },
  { name: "violet", hex: "#EE82EE" },
  { name: "wheat", hex: "#F5DEB3" },
  { name: "white", hex: "#FFFFFF" },
  { name: "whitesmoke", hex: "#F5F5F5" },
  { name: "yellow", hex: "#FFFF00" },
  { name: "yellowgreen", hex: "#9ACD32" }
];

// src/domain/naming/nearest-name.ts
function nearestName(color) {
  const { r, g, b } = color.toRgb();
  let best = CSS_NAMED_COLORS[0];
  let bestDist = Infinity;
  for (const entry of CSS_NAMED_COLORS) {
    const rgb = Color.fromHex(entry.hex).toRgb();
    const d = (rgb.r - r) ** 2 + (rgb.g - g) ** 2 + (rgb.b - b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = entry;
    }
  }
  return best.name;
}

// src/application/resolve-color-name.ts
function resolveColorName(hex) {
  return nearestName(Color.fromHex(hex));
}

// src/infrastructure/clipboard-browser.ts
var browserClipboard = {
  async writeText(text) {
    await navigator.clipboard.writeText(text);
  }
};

// src/ui/primitives/SegmentedControl.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var SELECTED_BG = "#0D9488";
var SELECTED_TEXT = "#FFFFFF";
var UNSELECTED_BG = "#FFFFFF";
var UNSELECTED_TEXT = "#212121";
var BORDER = "#E0E0E0";
var BASE_SPACING = 8;
var MIN_SEGMENT_HEIGHT = 32;
var rootStyle = {
  display: "flex",
  width: "100%",
  border: `1px solid ${BORDER}`,
  borderColor: BORDER,
  borderRadius: BASE_SPACING,
  overflow: "hidden",
  boxSizing: "border-box"
};
function segmentStyle(selected, isLast) {
  return {
    flex: 1,
    minHeight: MIN_SEGMENT_HEIGHT,
    padding: BASE_SPACING,
    margin: 0,
    border: "none",
    borderRight: isLast ? "none" : `1px solid ${BORDER}`,
    borderRadius: 0,
    backgroundColor: selected ? SELECTED_BG : UNSELECTED_BG,
    color: selected ? SELECTED_TEXT : UNSELECTED_TEXT,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: selected ? 600 : 400,
    lineHeight: 1.2,
    outlineOffset: 2
  };
}
function SegmentedControl({
  options,
  value,
  onChange,
  "aria-label": ariaLabel,
  className
}) {
  const buttonRefs = (0, import_react.useRef)([]);
  const selectAt = (0, import_react.useCallback)(
    (index) => {
      const option = options[index];
      if (!option) return;
      onChange(option.value);
      buttonRefs.current[index]?.focus();
    },
    [onChange, options]
  );
  const onKeyDown = (0, import_react.useCallback)(
    (event, index) => {
      const { key } = event;
      if (key === "ArrowRight" || key === "ArrowDown") {
        event.preventDefault();
        selectAt((index + 1) % options.length);
        return;
      }
      if (key === "ArrowLeft" || key === "ArrowUp") {
        event.preventDefault();
        selectAt((index - 1 + options.length) % options.length);
        return;
      }
      if (key === "Home") {
        event.preventDefault();
        selectAt(0);
        return;
      }
      if (key === "End") {
        event.preventDefault();
        selectAt(options.length - 1);
        return;
      }
      if (key === "Enter" || key === " ") {
        event.preventDefault();
        selectAt(index);
      }
    },
    [options.length, selectAt]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      className: ["segmented-control", className].filter(Boolean).join(" "),
      style: rootStyle,
      "data-testid": "segmented-control",
      children: options.map((option, index) => {
        const selected = option.value === value;
        const isLast = index === options.length - 1;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            ref: (el) => {
              buttonRefs.current[index] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": selected,
            tabIndex: 0,
            style: segmentStyle(selected, isLast),
            onClick: () => onChange(option.value),
            onKeyDown: (event) => onKeyDown(event, index),
            children: option.label
          },
          option.value
        );
      })
    }
  );
}

// src/ui/controls/HarmonyControl.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var HARMONY_OPTIONS = [
  { value: "complementary", label: "Complementary" },
  { value: "analogous", label: "Analogous" },
  { value: "triadic", label: "Triadic" }
];
function isHarmonyMode(value) {
  return value === "complementary" || value === "analogous" || value === "triadic";
}
function HarmonyControl({
  value,
  onChange,
  className
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    SegmentedControl,
    {
      className,
      "aria-label": "Harmony mode",
      value,
      options: HARMONY_OPTIONS,
      onChange: (next) => {
        if (isHarmonyMode(next)) {
          onChange(next);
        }
      }
    }
  );
}

// src/ui/controls/SizeControl.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var SIZE_OPTIONS = [2, 3, 4, 5];
function isSizeOption(n) {
  return n === 2 || n === 3 || n === 4 || n === 5;
}
function SizeControl({ value, onChange, className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    SegmentedControl,
    {
      className,
      "aria-label": "Palette size",
      value: String(value),
      options: SIZE_OPTIONS.map((n) => ({
        value: String(n),
        label: String(n)
      })),
      onChange: (next) => {
        const parsed = Number(next);
        if (isSizeOption(parsed)) {
          onChange(parsed);
        }
      }
    }
  );
}

// src/ui/ColorWheelBlock.tsx
var import_react_colorful = require("react-colorful");
var import_jsx_runtime4 = require("react/jsx-runtime");
function ColorWheelBlock({ hex, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { "data-testid": "color-wheel-block", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_react_colorful.HexColorPicker, { color: hex, onChange }) });
}

// src/ui/primitives/CopyButton.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
var MIN_TARGET = 32;
var buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: MIN_TARGET,
  minHeight: MIN_TARGET,
  width: MIN_TARGET,
  height: MIN_TARGET,
  padding: 0,
  margin: 0,
  border: "1px solid #E0E0E0",
  borderRadius: 4,
  background: "#FFFFFF",
  color: "#212121",
  cursor: "pointer",
  boxSizing: "border-box",
  outlineOffset: 2
};
function CopyIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    "svg",
    {
      className: "copy-icon",
      "data-lucide": "copy",
      xmlns: "http://www.w3.org/2000/svg",
      width: 16,
      height: 16,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
      ]
    }
  );
}
function CopyButton({
  onClick,
  className,
  "aria-label": ariaLabel = "Copy hex"
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    "button",
    {
      type: "button",
      "data-testid": "copy-hex",
      "aria-label": ariaLabel,
      className: ["copy-button", className].filter(Boolean).join(" "),
      style: buttonStyle,
      onClick,
      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CopyIcon, {})
    }
  );
}

// src/ui/primitives/Swatch.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var SURFACE = "#FFFFFF";
var BORDER2 = "#E0E0E0";
var TEXT = "#212121";
var TEXT_MUTED = "#757575";
var STACK_GAP = 8;
var CHIP_SIZE = 48;
var rootStyle2 = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: STACK_GAP,
  background: SURFACE,
  margin: 0,
  padding: 0,
  boxSizing: "border-box"
};
var chipStyle = (hex) => ({
  width: CHIP_SIZE,
  height: CHIP_SIZE,
  background: hex,
  border: `1px solid ${BORDER2}`,
  borderRadius: 4,
  boxSizing: "border-box",
  flexShrink: 0
});
var nameStyle = {
  color: TEXT,
  fontSize: 14,
  fontWeight: 500,
  lineHeight: 1.2,
  margin: 0
};
var hexStyle = {
  color: TEXT_MUTED,
  fontSize: 12,
  fontWeight: 400,
  lineHeight: 1.2,
  margin: 0
};
function displayName(name) {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : "Custom";
}
function Swatch({ hex, name, onCopy, className }) {
  const label = displayName(name);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "div",
    {
      className: ["swatch", className].filter(Boolean).join(" "),
      style: rootStyle2,
      "data-testid": "swatch",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "div",
          {
            "data-testid": "swatch-chip",
            style: chipStyle(hex),
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { "data-testid": "swatch-name", style: nameStyle, children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { "data-testid": "swatch-hex", style: hexStyle, children: hex }),
        onCopy ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CopyButton, { onClick: onCopy }) : null
      ]
    }
  );
}

// src/ui/SwatchBar.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var GAP = 16;
var MARGIN_TOP = 24;
var barStyle = {
  display: "flex",
  flexDirection: "row",
  flexWrap: "wrap",
  gap: GAP,
  marginTop: MARGIN_TOP,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
  padding: 0,
  boxSizing: "border-box",
  width: "100%",
  maxWidth: 560
};
function SwatchBar({ items, onCopy, className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    "div",
    {
      className: ["swatch-bar", className].filter(Boolean).join(" "),
      style: barStyle,
      role: "list",
      "data-testid": "swatch-bar",
      children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          role: "listitem",
          "data-testid": "swatch-bar-item",
          children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            Swatch,
            {
              hex: item.hex,
              name: item.name,
              onCopy: onCopy ? () => onCopy(item.hex) : void 0
            }
          )
        },
        `${item.index}-${item.hex}`
      ))
    }
  );
}

// src/ui/primitives/InlineFeedback.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
var SUCCESS_BG = "#4CAF50";
var ERROR_BG = "#F44336";
var ELEVATION_8 = "0 8px 24px rgba(0,0,0,.16)";
var baseStyle = {
  margin: 0,
  padding: "8px 12px",
  borderRadius: 4,
  color: "#FFFFFF",
  fontSize: 14,
  lineHeight: 1.4,
  boxShadow: ELEVATION_8,
  boxSizing: "border-box",
  maxWidth: 320
};
function variantBackground(variant = "success") {
  return variant === "error" ? ERROR_BG : SUCCESS_BG;
}
function InlineFeedback({
  message,
  variant = "success",
  className,
  style,
  "data-testid": testId = "inline-feedback"
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    "div",
    {
      role: "status",
      "data-testid": testId,
      "data-variant": variant,
      className: ["inline-feedback", className].filter(Boolean).join(" "),
      style: {
        ...baseStyle,
        backgroundColor: variantBackground(variant),
        ...style
      },
      children: message
    }
  );
}

// src/ui/Toast.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var toastPositionStyle = {
  position: "fixed",
  top: 16,
  right: 16,
  zIndex: 1e3
};
function Toast({
  message,
  variant = "success",
  className
}) {
  if (message == null || message === "") {
    return null;
  }
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
    InlineFeedback,
    {
      message,
      variant,
      className: ["toast", className].filter(Boolean).join(" "),
      style: toastPositionStyle,
      "data-testid": "toast"
    }
  );
}

// src/ui/ColorPalette.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
var SAFE_DEFAULT_HEX = "#FF0000";
var DEFAULT_SIZE = 5;
var DEFAULT_HARMONY = "analogous";
var TOAST_DISMISS_MS = 2e3;
var card = {
  background: "#FFFFFF",
  color: "#212121",
  padding: 32,
  borderRadius: 8,
  border: "1px solid #E0E0E0",
  maxWidth: 560,
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: 16
};
var hexReadout = {
  color: "#212121",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  fontWeight: 500,
  margin: 0
};
var controlsStack = {
  display: "flex",
  flexDirection: "column",
  gap: 16,
  width: "100%"
};
var mutedError = {
  color: "#757575",
  fontSize: 14,
  margin: 0
};
function initialColor(defaultHex) {
  try {
    return Color.fromHex(defaultHex ?? SAFE_DEFAULT_HEX);
  } catch {
    return Color.fromHex(SAFE_DEFAULT_HEX);
  }
}
function coerceSize(value) {
  if (value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  return DEFAULT_SIZE;
}
function coerceHarmony(value) {
  if (value === "complementary" || value === "analogous" || value === "triadic") {
    return value;
  }
  return DEFAULT_HARMONY;
}
function nameForHex(hex) {
  try {
    const name = resolveColorName(hex);
    return name.trim().length > 0 ? name : "Custom";
  } catch {
    return "Custom";
  }
}
function ColorPalette({
  defaultHex,
  defaultSize,
  defaultHarmony,
  className,
  debug,
  onPaletteChange,
  onCopy,
  clipboard = browserClipboard
}) {
  const [base, setBase] = (0, import_react2.useState)(() => initialColor(defaultHex));
  const [size, setSize] = (0, import_react2.useState)(() => coerceSize(defaultSize));
  const [harmony, setHarmony] = (0, import_react2.useState)(
    () => coerceHarmony(defaultHarmony)
  );
  const [toastMessage, setToastMessage] = (0, import_react2.useState)(null);
  const [toastVariant, setToastVariant] = (0, import_react2.useState)(
    "success"
  );
  const lastGoodColorsRef = (0, import_react2.useRef)([]);
  const toastTimerRef = (0, import_react2.useRef)(null);
  const hex = base.toHex();
  const { colors, generationError } = (0, import_react2.useMemo)(() => {
    try {
      const next = generatePalette(base.toHex(), harmony, size);
      lastGoodColorsRef.current = next;
      return { colors: next, generationError: null };
    } catch (e) {
      if (e instanceof DomainError) {
        return {
          colors: lastGoodColorsRef.current,
          generationError: e.message
        };
      }
      throw e;
    }
  }, [base, harmony, size]);
  const swatches = (0, import_react2.useMemo)(
    () => colors.map((c, index) => ({
      hex: c.toHex(),
      name: nameForHex(c.toHex()),
      index
    })),
    [colors]
  );
  (0, import_react2.useEffect)(() => {
    onPaletteChange?.(swatches);
  }, [swatches, onPaletteChange]);
  (0, import_react2.useEffect)(() => {
    if (debug) {
      console.debug("[ColorPalette]", { mode: harmony, size, baseHex: hex });
    }
  }, [debug, harmony, size, hex]);
  (0, import_react2.useEffect)(
    () => () => {
      if (toastTimerRef.current != null) {
        clearTimeout(toastTimerRef.current);
      }
    },
    []
  );
  const showToast = (0, import_react2.useCallback)(
    (message, variant) => {
      if (toastTimerRef.current != null) {
        clearTimeout(toastTimerRef.current);
      }
      setToastMessage(message);
      setToastVariant(variant);
      toastTimerRef.current = setTimeout(() => {
        setToastMessage(null);
        toastTimerRef.current = null;
      }, TOAST_DISMISS_MS);
    },
    []
  );
  const handleCopy = (0, import_react2.useCallback)(
    async (swatchHex) => {
      try {
        await copyHex(Color.fromHex(swatchHex), clipboard);
        showToast(`Copied ${swatchHex}`, "success");
        onCopy?.(swatchHex);
      } catch {
        showToast("Could not copy to clipboard", "error");
      }
    },
    [clipboard, onCopy, showToast]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
    "section",
    {
      className: ["color-palette", className].filter(Boolean).join(" "),
      style: card,
      "data-testid": "color-palette",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h1", { style: { color: "#0D9488", fontSize: 24, fontWeight: 600, margin: 0 }, children: "Color Palette" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          ColorWheelBlock,
          {
            hex,
            onChange: (nextHex) => {
              try {
                setBase(Color.fromHex(nextHex));
              } catch {
              }
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { "data-testid": "base-hex", style: hexReadout, children: hex }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { "data-testid": "palette-controls", style: controlsStack, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SizeControl, { value: size, onChange: setSize }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(HarmonyControl, { value: harmony, onChange: setHarmony })
        ] }),
        generationError ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { "data-testid": "palette-generation-error", style: mutedError, children: generationError }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SwatchBar, { items: swatches, onCopy: handleCopy }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Toast, { message: toastMessage, variant: toastVariant })
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ColorPalette,
  generatePalette,
  resolveColorName
});
//# sourceMappingURL=index.cjs.map