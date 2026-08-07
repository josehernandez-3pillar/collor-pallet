# Test Plan - Scope: Full Implementation

**Project**: Color Palette Component  
**Created**: 2026-07-20  
**Author**: QA Agent (AIRE_QA)  
**Source**: `docs/requirements.md`, `docs/plans/implementation-plan.md`, story QA candidates  
**Status**: Ready for execution via `aire-qa-validate`

---

## Scope

**Coverage**: Full implementation — Epics 1–5, Stories 1.0–5.2 (MVP)

**In Scope**:
- Success Criteria SC-1…SC-7 and Failure Criteria FC-1…FC-5
- Functional features: wheel, harmony, size 2–5, swatch bar name+hex, copy hex, npm/React embed
- Automated regression (`npm test`, lint, build) and manual demo UAT
- NFR smoke: no auth, no secrets, keyboard access to size/mode/copy, immediate palette updates
- Quality gates from requirements + AIRE QA rulebook

**Out of Scope**:
- Pantone® / licensed color systems
- Auth, multi-user, persistence, history of copied colors
- Drag-reorder swatches, Storybook, public npm publish
- Hard p95 performance SLAs beyond “feels immediate”
- Full WCAG AA audit (MVP: basic keyboard only)
- Cross-browser matrix beyond one evergreen browser for this validation pass (note residual risk)

---

## Requirements Traceability

| Requirement ID | Description | Test Scenarios |
|----------------|-------------|----------------|
| SC-1 | Select base color from wheel → valid `#RRGGBB` | TC-010, TC-011, TC-012, TC-E01 |
| SC-2 | Palette sizes 2, 3, 4, 5 → exactly N swatches | TC-020–TC-024, TC-E02 |
| SC-3 | Harmony modes complementary / analogous / triadic | TC-030–TC-033, TC-E03 |
| SC-4 | Swatch bar under color wheel | TC-040, TC-E04 |
| SC-5 | Each swatch name + hex | TC-041–TC-043, TC-E04 |
| SC-6 | Copy hex to clipboard + feedback | TC-050–TC-053, TC-E05 |
| SC-7 | React/npm consumable (build + docs + demo import) | TC-060–TC-063, TC-E06 |
| FC-1 | Wrong palette count unacceptable | TC-020–TC-024 (neg), TC-R01 |
| FC-2 | Blank name/hex unacceptable | TC-041–TC-043 (neg), TC-R02 |
| FC-3 | Not embeddable unacceptable | TC-060–TC-062 |
| FC-4 | Invalid hex unacceptable | TC-010–TC-012, TC-050 |
| FC-5 | Broken harmony unacceptable | TC-030–TC-033, TC-E03 |
| NFR-Sec | No hardcoded credentials; clipboard hex only | TC-070 |
| NFR-A11y | Keyboard access size/mode/copy | TC-071 |
| NFR-Perf | Regeneration without full reload / freeze | TC-E07 |
| Feature Wheel | react-colorful; regenerate on base change | TC-010–TC-013 |
| Feature Harmony | Mode change regenerates; distinct colors | TC-030–TC-033 |
| Feature Size | UI offers 2–5; N swatches | TC-020–TC-024 |
| Feature Swatch Bar | Under wheel; sample+name+hex; updates | TC-040–TC-043 |
| Feature Copy | Per-swatch copy; exact hex; toast | TC-050–TC-053 |
| Feature Embed | Package + README + props API | TC-060–TC-063 |
| Story 1.0 | Tooling seed | TC-001 |
| Story 1.1 | Demo mounts ColorPalette | TC-002, TC-E06 |
| Story 2.1 | Color / PaletteSize domain | TC-003–TC-005 |
| Story 2.2 | Wheel UI | TC-010–TC-012 |
| Story 3.1 | generatePalette / strategies | TC-020, TC-030–TC-031 |
| Story 3.2 | Size/harmony controls wired | TC-021–TC-024, TC-032 |
| Story 4.1 | resolveColorName | TC-042–TC-043 |
| Story 4.2 | SwatchBar | TC-040–TC-041 |
| Story 5.1 | Copy + toast | TC-050–TC-053 |
| Story 5.2 | Build + README | TC-060–TC-063 |

---

## Test Categories

### Unit Tests (automated — already in repo; re-run for gate)
- Domain: `Color`, `PaletteSize`, harmony strategies, nearest-name catalog
- Application: `generatePalette`, `resolveColorName`, `copyHex` (mock `ClipboardPort`)
- UI primitives/controls: SegmentedControl, Size/Harmony, Swatch, SwatchBar, CopyButton, Toast
- Package contracts: barrel exports, package.json exports map, README contract, tsup config

### Integration / Component Tests
- `ColorPalette` RTL: wheel → controls → swatch bar; size N → N swatches; mode/wheel regenerate; copy success/error toasts with mock clipboard

### E2E / Manual Demo UAT
- `npm run dev` demo: full user journey on desktop browser
- `npm run build` + inspect `dist/` + README import path

### Regression Suite
- Full `npm test` + `npm run lint` + `npm run build` before release decision
- Confirm no FC-1…FC-5 regressions on demo after build

---

## Test Scenarios

| ID | Category | Scenario | Expected Result | Priority |
|----|----------|----------|-----------------|----------|
| TC-001 | Unit/Manual | `npm install` / scripts from story 1.0 still run | `test`, `lint`, `build`, `dev` scripts resolve | High |
| TC-002 | E2E | Open demo; see Color Palette heading | Heading visible; no auth gate | High |
| TC-003 | Unit | Valid `#RRGGBB` / `#RGB` normalize via `Color.fromHex` | Round-trip / normalize; no silent invalid | High |
| TC-004 | Unit | Invalid hex rejected | `DomainError` (or equivalent); no crash | High |
| TC-005 | Unit | PaletteSize only 2–5 | Illegal sizes rejected | High |
| TC-010 | Integration | Wheel interaction updates base hex readout | Displayed hex matches `/^#[0-9A-Fa-f]{6}$/` | Critical |
| TC-011 | Integration | Invalid `defaultHex` coerced | Defaults to documented fallback (e.g. `#FF0000`); no crash | High |
| TC-012 | Integration | Base change regenerates swatches with current size/mode | Swatch count unchanged; hex set updates | Critical |
| TC-013 | Unit/Int | Wheel uses react-colorful path | Picker present (`HexColorPicker` / testid) | High |
| TC-020 | Unit | `generatePalette` sizes 2–5 × 3 modes | Length === N; index 0 === base | Critical |
| TC-021 | Integration | Select size 2 | Exactly 2 `data-testid="swatch"` | Critical |
| TC-022 | Integration | Select size 3 | Exactly 3 swatches | Critical |
| TC-023 | Integration | Select size 4 | Exactly 4 swatches | Critical |
| TC-024 | Integration | Select size 5 (default) | Exactly 5 swatches | Critical |
| TC-030 | Unit | complementary / analogous / triadic registered | Known modes succeed; unknown throws | Critical |
| TC-031 | Unit | Same inputs → same hex list (idempotent) | Deterministic output | Medium |
| TC-032 | Integration | Change harmony mode without remounting wheel | Swatch hexes change; wheel still present | Critical |
| TC-033 | E2E | Cycle all three modes on demo | Visible palette change each time | High |
| TC-040 | Integration/E2E | DOM order wheel → controls → swatch bar | Bar below wheel/controls | Critical |
| TC-041 | Integration | Every swatch has non-empty name + hex text | No blank; hex pattern `#RRGGBB` | Critical |
| TC-042 | Unit | Known CSS hex (e.g. `#FF0000`) → expected name | e.g. `red` (or catalog keyword) | High |
| TC-043 | Unit/Int | Arbitrary hex never blank name | Fallback `Custom` only if needed; never empty | Critical |
| TC-050 | Integration | Click copy; mock clipboard receives displayed hex | Exact string match | Critical |
| TC-051 | Integration | Success toast includes copied hex | e.g. `Copied #AABBCC`; top-right | High |
| TC-052 | Integration | Clipboard reject → error toast; hex still visible | No crash; message e.g. could not copy | High |
| TC-053 | Integration | Repeat copy same swatch | Second write succeeds / toast again | Medium |
| TC-060 | Manual | `npm run build` exit 0 | `dist/index.js`, `index.cjs`, `index.d.ts` exist | Critical |
| TC-061 | Unit | package.json `exports`/`types` point at dist | Contract tests pass | Critical |
| TC-062 | Unit | Barrel exports `ColorPalette` (+ props/types) | `src/index.test.ts` green | Critical |
| TC-063 | Manual | README has install, peers, usage import, props | Matches `ColorPalette` API | High |
| TC-070 | Security | Scan source/demo/README for secrets | No API keys/tokens/passwords | Critical |
| TC-071 | A11y | Keyboard to size/harmony segments and copy button | Focusable; activatable | Medium |
| TC-E01 | E2E | Demo: drag wheel; observe hex + swatches update | Valid hex; bar updates | Critical |
| TC-E02 | E2E | Demo: sizes 2 and 5 | Swatch counts match | Critical |
| TC-E03 | E2E | Demo: switch complementary ↔ analogous | Palette changes | Critical |
| TC-E04 | E2E | Demo: inspect each swatch name+hex+chip | All labeled | Critical |
| TC-E05 | E2E | Demo: copy (secure context); paste elsewhere | Clipboard = displayed hex; toast | Critical |
| TC-E06 | E2E | Demo refresh still mounts component | Heading + wheel + bar | High |
| TC-E07 | Perf | Rapid wheel moves | UI remains responsive; no multi-second freeze | Medium |
| TC-R01 | Regression | Full suite after build | `npm test` 100% pass | Critical |
| TC-R02 | Regression | Lint clean | `npm run lint` exit 0 | High |
| TC-R03 | Regression | Coverage ≥85% | Coverage report meets gate | Critical |

---

## Test Data Requirements

| Data set | Values | Use |
|----------|--------|-----|
| Valid hex | `#FF0000`, `#00FF00`, `#336699`, `#AABBCC`, lowercase/uppercase | Wheel, naming, copy |
| Invalid hex | `#GG0000`, `red`, ``, `#FFF` edge per domain rules | Coercion / DomainError |
| Sizes | `2`, `3`, `4`, `5` | Count matrix |
| Harmony modes | `complementary`, `analogous`, `triadic`, `unknown-mode` | Happy + error |
| Clipboard | Mock resolve / mock reject | Toast paths |
| CSS name samples | `#FF0000`→`red`, plus random hex | Naming correctness |
| Defaults | `defaultHex=#ff0000`, `defaultSize=5`, `defaultHarmony=analogous` | Initial render |

**Malicious / security**: attempt to place secret-like strings in props — must not appear in logs; clipboard only receives hex.

---

## Environment Requirements

| Environment | Configuration |
|-------------|---------------|
| Local Node | Node matching project engines; `npm ci` / `npm install` |
| Unit/Integration | Vitest + jsdom (`npm test`); no browser required |
| Demo E2E | `npm run dev` (Vite `root: demo`); desktop Chrome or Edge; HTTPS/localhost for Clipboard API |
| Build | `npm run build` (tsup); inspect `dist/` |
| OS | Developer macOS/Linux acceptable for MVP validation |

---

## Quality Gates

| Gate | Target | Required |
|------|--------|----------|
| Unit / suite coverage | ≥85% | Yes |
| Automated tests | 100% pass (`npm test`) | Yes |
| Lint | 0 errors (`npm run lint`) | Yes |
| Library build | `npm run build` exit 0; JS + `.d.ts` in `dist/` | Yes |
| Critical bugs (FC / SC breaks) | 0 open | Yes |
| High bugs | ≤2 with documented workarounds | Yes |
| Security | No hardcoded credentials; no critical/high vuln in product path (tooling CVEs tracked separately) | Yes |
| Code review | Stories reviewed or residual risk accepted | Yes (project gate) |
| Documentation | README import + props documented | Yes |
| Performance | Palette updates feel immediate on modern desktop | Yes (qualitative) |
| Accessibility (MVP) | Size, harmony, copy keyboard-operable | Yes (basic) |

**Release decision** (per QA rulebook):
- ✅ APPROVE RELEASE — all Critical scenarios pass; gates green; 0 critical bugs
- ⚠️ CONDITIONAL — only Medium/Low residuals documented
- ❌ BLOCK RELEASE — any Critical SC/FC failure or open critical bug

---

## Manual Testing Groups (execution order)

| Group | Stories | Focus | Primary TCs |
|-------|---------|-------|-------------|
| Foundation | 1.0, 1.1 | Install, demo boot | TC-001, TC-002, TC-E06 |
| Wheel | 2.1, 2.2 | Hex validity, picker | TC-003–TC-013, TC-E01 |
| Harmony | 3.1, 3.2 | Sizes 2–5, three modes | TC-020–TC-033, TC-E02–E03 |
| Swatches | 4.1, 4.2 | Names + bar under wheel | TC-040–TC-043, TC-E04 |
| Ship | 5.1, 5.2 | Copy, package import | TC-050–TC-063, TC-E05 |
| Gates | All | Suite + lint + build + secrets | TC-070, TC-R01–R03 |

---

## Schedule

| Phase | Date |
|-------|------|
| Test planning | 2026-07-20 |
| Test implementation | N/A — scenarios map to existing automated suite + manual UAT |
| Test execution | On `aire-qa-validate` |
| Results reporting | Validation report under `docs/testing/validation-report-full-YYYY-MM-DD.md` |

---

## Evidence Expectations (for validate)

For each Critical TC: command output, RTL assertion reference, or screenshot/notes for demo E2E.  
Paste coverage summary and full-suite pass counts into the validation report.  
Do not mark SC/FC done without evidence.
