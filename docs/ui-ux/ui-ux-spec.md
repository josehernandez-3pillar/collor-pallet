```yaml
version: 1.0
platform: Web
tech_stack: [React18, react-colorful, TypeScript, Vite-demo]

design_tokens:
  colors:
    primary: "#0D9488"
    secondary: "#134E4A"
    success: "#4CAF50"
    error: "#F44336"
    warning: "#FF9800"
    background: "#FAFAFA"
    surface: "#FFFFFF"
    text: "#212121"
    text_muted: "#757575"
    border: "#E0E0E0"
  breakpoints: {lg: 1024px, xl: 1280px}
  spacing:
    base: 8px
    scale: {lg: [4,8,16,24,32,48,64], sm: [4,8,12,16,24,32,48]}
  typography:
    font_family: "Roboto, system-ui, sans-serif"
    base_size: 16px
    scale: {lg: [12,14,16,20,24,32], sm: [11,13,15,18,22,28]}
    weights: [400,500,600,700]
  elevation: {0: none, 1: "0 1px 2px rgba(0,0,0,.08)", 2: "0 2px 6px rgba(0,0,0,.12)", 4: "0 4px 12px rgba(0,0,0,.14)", 8: "0 8px 24px rgba(0,0,0,.16)", 16: "0 16px 48px rgba(0,0,0,.2)"}
  touch_targets: {desktop_min: 32px, touch_min: 44px, comfortable: 48px, spacing: 8px}
  icons: {set: Lucide, style: outlined}
  density: low

responsive_behavior:
  layout:
    navigation: demo_fixed_sidebar_component_none
    grid: {xl: 12_columns, lg: 12_columns}
    content: {xl: max_width_centered_560, lg: max_width_centered_560}
  components:
    color_palette: {stack: [wheel, controls, swatch_bar]}
    swatch_bar: {lg: horizontal_wrap, sm: horizontal_wrap}
    controls: {lg: full_width_segmented, sm: full_width_segmented}
    toast: {position: top_right}

ux_logic:
  validation: on_change_discrete_controls
  error_display: toast_top_right
  success_feedback: toast_copied_hex
  loading_states: spinner_if_gt_100ms
  navigation: demo_sidebar_only
  data_density: low

component_map:
  navigation: DemoShell.sidebar
  wheel: ColorWheelBlock.react-colorful
  forms: SizeSegmentedControl, HarmonySegmentedControl
  swatches: SwatchBar > Swatch > CopyButton
  notifications: Toast
  loading: Spinner

user_journey:
  primary_path: pick_base > set_size > set_harmony > read_swatches > copy_hex
  critical_flows: [base_select, size_2_to_5, harmony_modes, copy_clipboard]

a11y:
  level: WCAG_AA
  focus_states: true
  keyboard_nav: true
  aria_labels: required
  color_contrast: "4.5:1"

patterns:
  error_display: toast_top_right
  success_feedback: toast_copied_hex
  bulk_actions: na
  search_filter: na
  layout_contract: wheel_above_swatch_bar
```
