# Story 5.1: Copy hex to clipboard with toast feedback

**File**: `docs/plans/stories/epic-5-story-5.1-Copy-hex-to-clipboard-with-toast-feedback.md`

**BUILDID**: NO-CYCLE | **Epic**: 5 - COPY & SHIP | **ID**: 5.1 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 6  
**Requires**: [4.2]  
**Enables**: [5.2]  
**Files Touched**:
  - src/application/ports/clipboard.ts
  - src/infrastructure/clipboard-browser.ts
  - src/application/copy-hex.ts
  - src/application/copy-hex.test.ts
  - src/ui/primitives/CopyButton.tsx
  - src/ui/primitives/InlineFeedback.tsx
  - src/ui/Toast.tsx
  - src/ui/SwatchBar.tsx
  - src/ui/primitives/Swatch.tsx
  - src/ui/ColorPalette.tsx  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** clicking copy on a swatch places that swatch’s exact `#RRGGBB` on the clipboard and shows a success toast “Copied #RRGGBB”; denial shows an error toast while hex remains visible (SC-6). **Mechanism:** `ClipboardPort` + browser adapter; `copyHex` use case; `CopyButton` on each `Swatch`; `Toast` top-right per UI spec. **Authz & preconditions:** no auth; permission `palette:copy-hex`; Secure Context recommended for Clipboard API. **Edge & idempotency:** repeated copy writes same hex again; permission denied → error toast, no crash; hex always still readable for manual copy. **Regression:** clipboard content equals displayed hex; toast paths; release-blocking if copy writes wrong value.

---

#### 👤 User Reference

**Description**:  
Users can copy any swatch’s hex code for use in design tools or code. After a successful copy, a short toast confirms what was copied. If the browser blocks clipboard access, the user still sees the hex on screen and gets an error toast — they are never left guessing. Edge cases: copying twice works both times; a blocked clipboard does not break the palette UI.

**Acceptance Criteria**:
- Each swatch has a clear copy action.
- Successful copy puts the exact displayed hex on the clipboard.
- A success toast appears (top-right) including the copied hex.
- If copy fails (permission/API), an error toast appears and the hex remains visible.
- Repeating copy on the same swatch still works.
- No login required.

**User Journey** (no role variation — all users see the same view):
- **Entry**: User views swatch bar with name + hex.
- **Load**: Copy buttons visible per swatch (Lucide outlined copy icon or text “Copy”).
- **Render**: Toast host ready (portal/fixed top-right).
- **Interact**: User activates Copy → clipboard updated → success toast ~2s.
- **Empty/error**: Clipboard denied → error toast; page remains usable; hex still selectable visually.
- **Responsive**: Toast top-right on desktop; button ≥32px target.

**Flow Diagram**:

```mermaid
flowchart TD
  A[User activates Copy on swatch] --> B[copyHex Color via ClipboardPort]
  B --> C{writeText ok?}
  C -- yes --> D[Toast success Copied hex]
  C -- no --> E[Toast error clipboard blocked]
  D --> F[Optional onCopy callback]
  E --> G[Hex remains visible]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-6; `palette:copy-hex`
- `docs/ui-ux/ui-ux-spec.md` — toast_top_right; success_feedback toast_copied_hex; icons Lucide outlined
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — Port/Adapter clipboard DO/DON'T
- Story 4.2

**Design Tokens** (FE):
- Colors: success toast bg `#4CAF50` or surface with success text; error `#F44336`; toast elevation 8
- Spacing: toast 16px from top/right; ~2s dismiss
- Typography: 14px toast text
- Icons: Lucide `Copy` outlined on button
- Touch: CopyButton min 32px

**Description**:  
Define `ClipboardPort.writeText`. Implement `browserClipboard` using `navigator.clipboard.writeText`. `copyHex(color, port)` writes `color.toHex()`. UI: `CopyButton`, `Toast` queue/single slot, wire through `Swatch` → `SwatchBar` → `ColorPalette` (inject browser port by default; allow override for tests). Call optional `onCopy(hex)`. Never call `navigator.clipboard` from application layer directly.

**Acceptance Criteria**:
- [ ] Port + browser adapter + `copyHex` use case with unit tests (mock port)
- [ ] Each swatch exposes copy control (`data-testid="copy-hex"`)
- [ ] Success path shows toast containing the hex
- [ ] Failure path shows error toast; component does not crash
- [ ] Component test with mock clipboard resolves/rejects
- [ ] Hex text remains visible regardless of copy outcome
- [ ] Application layer has no direct `navigator` reference

**RBAC Enforcement**:  
No role-differentiated access — single actor.

| Persona | Permission key | Guarded route/endpoint | Allowed | Denied behavior | UI when denied |
|---------|----------------|------------------------|---------|-----------------|----------------|
| User | palette:copy-hex | CopyButton / clipboard write | yes | n/a auth; browser may deny clipboard | error toast; hex still visible |

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Copy success | Toast `Copied #RRGGBB` | clipboard = hex; onCopy? |
| Repeat copy (idempotent) | Success toast again | clipboard overwritten with same hex |
| Clipboard API rejects | Error toast message | no crash; hex visible |
| Missing clipboard API | Error toast / graceful fail | hex visible |
| Unauthorized app user | N/A | None |
| Wrong hex copied | **Fail AC** | Must equal displayed |

**QA-observable behaviour**:
- After success, clipboard text equals the swatch’s shown hex (test via mock).
- Toast appears top-right on success and on failure (different message).
- **What does NOT change**: palette colors/names unchanged by copy.

**Prerequisites**: 4.2 Done.

**Context**:  
`docs/ui-ux/ui-ux-spec.md`, story 4.2, patterns clipboard section

**Patterns**: Port/Adapter; CopyButton + InlineFeedback/Toast primitives — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Add port + adapter + use case + unit tests with mock port.

2. Add `CopyButton` and `Toast` (controlled `message` + `variant`).

3. Extend `Swatch` with `onCopy?: () => void` rendering CopyButton.

4. `ColorPalette` provides:
   ```tsx
   const clipboard = browserClipboard;
   const handleCopy = async (hex: string) => {
     try {
       await copyHex(Color.fromHex(hex), clipboard);
       showToast(`Copied ${hex}`, 'success');
       onCopy?.(hex);
     } catch {
       showToast('Could not copy to clipboard', 'error');
     }
   };
   ```

5. RTL tests with mock port.

**Tests**:

```ts
it('copyHex writes hex via port', async () => {
  const writes: string[] = [];
  const port = { writeText: async (t: string) => { writes.push(t); } };
  await copyHex(Color.fromHex('#AABBCC'), port);
  expect(writes).toEqual(['#AABBCC']);
});
```

```tsx
it('shows success toast after copy', async () => { /* mock port + click copy */ });
```

Manual:
- Demo on HTTPS/localhost: copy → paste into editor matches hex
- (Optional) deny permission and confirm error toast

**Quality**: ESLint 0; tests pass; coverage on copy-hex + button wiring; no secrets logged

**OUT**:  
❌ npm package README/tsup final polish (5.2)  
❌ History of copied colors  
❌ Copy name instead of hex (hex only)

**Evidence**:  
- Test output  
- Screenshot of success toast  
- Note of manual paste verification
