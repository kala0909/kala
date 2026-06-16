# Tech Spec — DFA Visualizer

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| next | ^15.0 | Framework, App Router, file-based routing |
| react | ^19.0 | UI library |
| react-dom | ^19.0 | React DOM renderer |
| typescript | ^5.6 | Type safety |
| @types/react | ^19.0 | React type definitions |
| @types/react-dom | ^19.0 | ReactDOM type definitions |
| @xyflow/react | ^12.3 | React Flow graph canvas — DFA state/transition rendering, drag, pan, zoom, edge routing |
| zustand | ^5.0 | Global state management — DFA model, simulation, theme, undo |
| framer-motion | ^11.18 | Component-level animations — hero entrance, scroll reveals, modal, accordion, pulsing rings |
| @fontsource/ibm-plex-sans | ^5.0 | Self-hosted IBM Plex Sans (400, 600) |
| @fontsource/ibm-plex-mono | ^5.0 | Self-hosted IBM Plex Mono (400, 500, 600) |

No shadcn/ui or Carbon React Components. The design is fully custom flat (0px border-radius) with explicit tokens and layouts that do not map to any component library. Building from raw elements is faster than overriding a design system.

**Dev dependencies**: tailwindcss, postcss, autoprefixer, @tailwindcss/typography (for the Learn page prose), eslint, @eslint/eslintrc (Next.js built-in lint).

---

## Component Inventory

### Layout (shared across pages)

| Component | Source | Notes |
|-----------|--------|-------|
| Layout | Custom | Theme provider wrapper (CSS custom properties), persistent nav bar, page content outlet |
| NavigationBar | Custom | App logo, page links (Simulator/Examples/Learn), theme toggle button. Sticky, 48px height. Collapses to hamburger on mobile. |
| MobileMenu | Custom | Slide-in overlay menu for mobile navigation |

### Page Sections

| Page | Section Component | Notes |
|------|-------------------|-------|
| Home | HeroSection | Full-viewport with animated background DFA canvas at 15% opacity |
| Home | FeaturesSection | 3-column feature card grid |
| Home | HowItWorksSection | 4-step horizontal timeline |
| Home | FooterSection | Shared footer (used on all pages) |
| Simulator | ControlPanel | 320px left sidebar: state list, input, simulation controls, validation, export |
| Simulator | SimulatorCanvas | React Flow `<ReactFlow>` instance with custom nodes/edges, minimap, zoom controls |
| Simulator | BottomInfoTray | Collapsible 280px tray with 3 tabs: Transition Table, Formal Definition, Explanation |
| Simulator | SimulationOverlay | Floating panel during simulation showing current state, symbol, remaining input, status |
| Examples | ExamplesGrid | Responsive card grid of 5 pre-built DFA examples |
| Examples | ExampleDetailModal | Modal with full SVG preview, formal definition, transition table, sample strings |
| Learn | LearnPageHeader | Compact page title + subtitle |
| Learn | TableOfContents | Sticky sidebar (desktop) / collapsible dropdown (mobile). Scroll-spy active link tracking. |
| Learn | LearnContent | Long-scroll content with all 7 educational sections. Anchor link support on headings. |

### Reusable Components (used by multiple sections)

| Component | Source | Used By |
|-----------|--------|---------|
| Button | Custom | Everywhere — 4 variants (Primary, Secondary, Ghost, Danger), sharp corners, icon+text support |
| IconButton | Custom | Zoom controls, panel collapse, delete handles, nav actions |
| Input | Custom | String input, inline state name editing, inline transition label editing |
| Card | Custom | Feature cards, example cards — flat, 1px border, Surface Elevated bg |
| Badge | Custom | State badges (START/ACCEPT), simulation status, alphabet display |
| ToggleSwitch | Custom | Theme toggle — 40×20px track, CSS transition |
| Modal | Custom | Example detail modal, keyboard shortcuts modal, import modal — overlay + scale-in entrance |
| Toast | Custom | Simulation results, import/export feedback — auto-dismiss 5s, slide-in from bottom-right |
| SegmentedControl | Custom | Simulation speed (Slow/Normal/Fast) — sharp border, active segment fills |
| ContextMenu | Custom | Right-click on state nodes — Set Start / Toggle Accept / Delete |
| TransitionTable | Custom | Bottom info tray tab + example detail modal — scrollable, active cell highlight during sim |
| FormalDefinition | Custom | Bottom info tray tab + example detail modal — 5-tuple display, expandable delta |
| ExplanationPanel | Custom | Bottom info tray tab — auto-generated description + step-by-step simulation log |
| SimulationProgress | Custom | Thin progress bar in control panel, fill width = step/total |
| ValidationStatus | Custom | Icon + message row in control panel, shake animation on error |
| EmptyState | Custom | Canvas (pulsing illustration), examples (grid illustration), info tray placeholders |
| Accordion | Custom | Panel section collapse/expand, formal definition delta expand — height 0→auto animation |
| KeyboardShortcutsModal | Custom | Modal listing all shortcuts grouped by category |
| LiveBackgroundDFA | Custom | Hero section background — loops "abab" through 3-state DFA at 15% opacity |

### React Flow Custom Nodes & Edges

| Component | Type | Notes |
|-----------|------|-------|
| DFAStateNode | Custom Node | 60px circle. Variants: Normal, Start, Accept, Start+Accept. Selection ring, active pulse ring, inline name editing. 4 invisible connection handles (N/E/S/W). |
| DFATransitionEdge | Custom Edge | Smoothstep with arrowhead. Label at midpoint with symbol(s). Variants: Normal, Active (traveling dot marker). Delete handle on hover/select. Self-loop bezier curve. Multi-edge vertical offset. |

### Hooks

| Hook | Purpose |
|------|---------|
| useTheme | Read/write theme preference (light/dark), persist to localStorage, apply CSS custom properties |
| useSimulation | Orchestrate simulation playback: step execution, speed control, pause/resume/reset, progress tracking |
| useUndoRedo | Zustand middleware — record DFA actions, support 50-step history, keyboard shortcuts |
| useValidation | Validate DFA structure: single start state, deterministic transitions, missing transitions |
| useAutoGenerateExplanation | Map DFA pattern to human-readable description (ends-with, even-count, divisible-by, contains-substring) |
| useMediaQuery | Responsive breakpoint detection for layout adaptation |
| useScrollSpy | IntersectionObserver-based active section detection for Learn page TOC |

---

## Animation Implementation

| Animation | Library | Approach | Complexity |
|-----------|---------|----------|------------|
| Theme color transition (0.3s) | CSS | CSS custom property transition on `:root`, all color tokens reference custom properties | Low |
| Hero title word stagger | Framer Motion | `motion.span` per word, `staggerChildren: 0.06` on container, `y: 20→0` + `opacity: 0→1` | Low |
| Hero background DFA loop | Framer Motion + RAF | `motion.circle` for states with `animate` pulse. Transition activation via state-driven class toggles. Loop orchestrated by `setInterval` cycling through "abab". | Medium |
| Scroll indicator bounce | CSS | `@keyframes bounce { 0%,100% { translateY(0) } 50% { translateY(6px) } }`, 2s infinite | Low |
| Scroll-triggered section entrance (Features, How It Works, Learn) | Framer Motion | `whileInView` with `once: true`, threshold 0.2, `staggerChildren` on parent | Low |
| Feature card hover lift | CSS | `transition: transform 0.2s`, `hover: translateY(-2px)` | Low |
| How It Works connecting line draw | Framer Motion | `motion.div` with `initial: { scaleX: 0 }`, `whileInView: { scaleX: 1 }`, `transformOrigin: "left"` | Low |
| New state node appearance | Framer Motion | `motion.div` wrapper on DFAStateNode, `initial: { scale: 0.5, opacity: 0 }`, `animate: { scale: 1, opacity: 1 }`, spring transition | Low |
| New transition edge draw | CSS | `stroke-dasharray` + `stroke-dashoffset` animation on SVG path, 0.3s | Low |
| State deletion | Framer Motion | `AnimatePresence` + `exit: { scale: 0.5, opacity: 0 }` | Low |
| Active state pulse ring | CSS | `@keyframes pulse { … }` on a pseudo-element ring: scale 1→1.15→1 + opacity fade, 1.5s infinite | Low |
| Simulation transition path travel | Framer Motion | `motion.circle` with `pathLength` animation along SVG bezier path via `useMotionValue` + `useTransform` + `path.getPointAtLength()` | Medium |
| Panel accordion expand/collapse | Framer Motion | `AnimatePresence` + `motion.div` with `height: "auto"` animation | Low |
| Bottom info tray collapse/expand | Framer Motion | `motion.div` height animation between 40px and 280px | Low |
| Tab content cross-fade | Framer Motion | `AnimatePresence` with `opacity` + `x` (±8px) transition on tab switch | Low |
| Toast slide-in/out | Framer Motion | `AnimatePresence` + `motion.div` with `initial: { x: 100, opacity: 0 }`, `exit: { x: 100, opacity: 0 }` | Low |
| Modal scale-in entrance | Framer Motion | `AnimatePresence` + `motion.div`: `initial: { scale: 0.95, opacity: 0 }`, `animate: { scale: 1, opacity: 1 }`, spring with `damping: 25, stiffness: 300` | Low |
| Validation error shake | CSS | `@keyframes shake { 0%,100% { translateX(0) } 25% { translateX(-4px) } 50% { translateX(4px) } 75% { translateX(-4px) } }`, 0.3s | Low |
| Canvas empty state pulse | CSS | `@keyframes pulse { 0%,100% { opacity: 0.5 } 50% { opacity: 1 } }`, 3s infinite | Low |
| Scroll-spy TOC active transition | CSS | `transition` on border-left-color and font-weight, 0.1s | Low |
| Simulation progress bar fill | CSS | `transition: width 0.3s ease` on fill element | Low |
| Add State button attention pulse | CSS | `@keyframes pulse { … }` scale 1→1.02→1, 2s infinite | Low |
| Example card SVG preview hover | CSS | On card hover, trigger a single pulse animation on the SVG start state (via CSS selector `.card:hover .start-state`) | Low |
| Example card stagger entrance | Framer Motion | `whileInView` + `staggerChildren: 0.06` per card | Low |
| Page load sequence (Home) | Framer Motion | Orchestrated delays via `transition.delay` on each element: nav 0ms, bg 100ms, title words 200ms+, subtitle 600ms, CTAs 800ms, scroll indicator 1000ms | Low |
| Control panel section collapse | Framer Motion | `AnimatePresence` height animation on section body | Low |
| Mobile menu slide-in | Framer Motion | `motion.div` with `initial: { x: "-100%" }`, `animate: { x: 0 }`, slide from left | Low |
| Mobile bottom sheet drag | Framer Motion | `motion.div` with `drag: "y"`, `dragConstraints`, `dragElastic` for the simulator panel on tablet/mobile | Medium |

**Non-degradable animations** (all Low–Medium): No heavy WebGL, particle systems, or scroll-driven pinning. The path-travel dot is the most involved but uses Framer Motion's built-in path interpolation. All others are CSS keyframes or simple Framer Motion transitions. Framer Motion's `LazyMotion` with `domAnimation` feature should be used to reduce bundle size.

---

## State & Logic Plan

### 1. Global Store (Zustand) — `useDFAStore`

**DFA Model** (the core data structure):
```typescript
type State = { id: string; name: string; x: number; y: number; isStart: boolean; isAccept: boolean };
type Transition = { id: string; source: string; target: string; symbols: string[] };
type DFA = { states: State[]; transitions: Transition[]; alphabet: string[] };
```
- CRUD actions: `addState`, `deleteState`, `updateStateName`, `moveState`, `setStartState`, `toggleAcceptState`
- CRUD actions: `addTransition`, `deleteTransition`, `updateTransitionSymbols`
- `alphabet` is **derived** (computed from all transition symbols), not stored independently
- Full object stored under a single key to support atomic undo/redo snapshots

**Simulation State**:
```typescript
type Simulation = {
  inputString: string;
  currentStep: number; // -1 = not started, 0..n-1 = processing symbol at index, n = complete
  status: "idle" | "running" | "paused" | "complete";
  speed: "slow" | "normal" | "fast";
  steps: SimulationStep[]; // pre-computed path
};
type SimulationStep = { fromState: string; symbol: string; toState: string; index: number };
```
- Steps are **pre-computed** at simulation start by walking the input string through δ
- Missing transitions create a "trap" step that leads to rejection
- `runSimulation()` starts a `setInterval` loop advancing `currentStep` based on speed
- `pauseSimulation()`, `stepForward()`, `stepBackward()`, `resetSimulation()`

**UI State** (non-undoable, kept separate):
```typescript
type UIState = {
  selectedStateIds: string[];
  selectedTransitionIds: string[];
  editingStateId: string | null;        // inline name editing
  editingTransitionId: string | null;   // inline label editing
  panelCollapsed: boolean;
  infoTrayExpanded: boolean;
  activeInfoTab: "table" | "definition" | "explanation";
  contextMenu: { x: number; y: number; stateId: string } | null;
};
```

**Theme State** (separate store or localStorage direct):
```typescript
type ThemeState = { mode: "light" | "dark" };
```
- Persisted to localStorage. Applied to `<html>` element as `data-theme` attribute.
- CSS custom properties swap values based on `data-theme`.

### 2. Undo/Redo Architecture

- Zustand middleware that records **snapshots** of the DFA model (states + transitions) after every mutating action
- Separate history stack for DFA model only — UI state and simulation state are excluded from undo
- Stack capacity: 50 entries (LRU eviction)
- `undo()` and `redo()` replace the entire DFA model with a snapshot from the stack
- Keyboard shortcuts (Ctrl+Z, Ctrl+Shift+Z) bind to these actions globally

### 3. Simulation Engine

```typescript
function computeSimulationSteps(dfa: DFA, input: string): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const startState = dfa.states.find(s => s.isStart);
  if (!startState) return steps;
  
  let current = startState.id;
  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const transition = dfa.transitions.find(
      t => t.source === current && t.symbols.includes(symbol)
    );
    if (!transition) {
      steps.push({ fromState: current, symbol, toState: "__TRAP__", index: i });
      break;
    }
    steps.push({ fromState: current, symbol, toState: transition.target, index: i });
    current = transition.target;
  }
  return steps;
}
```
- Runs synchronously to pre-compute the full path before animation begins
- Trap state (missing transition) causes early termination with rejection
- Non-determinism validation runs before simulation; if violations exist, simulation is blocked

### 4. Validation Engine

```typescript
type ValidationIssue = { type: "error" | "warning"; message: string; elementId?: string };
function validateDFA(dfa: DFA): ValidationIssue[];
```
- **Error**: No start state, multiple start states, non-deterministic transitions (same source + symbol → multiple targets)
- **Warning**: Missing transitions for a state on alphabet symbols
- Re-computed on every DFA model change via Zustand subscription or selector
- Issues stored in the store; UI components read them for highlighting and messaging

### 5. React Flow ↔ Zustand Bridge

React Flow maintains its own internal node/edge positions. The bridge pattern:
- **On load**: Zustand `states` → React Flow `nodes` (with position), Zustand `transitions` → React Flow `edges`
- **On node drag**: React Flow `onNodeDragStop` → Zustand `moveState(stateId, x, y)`
- **On connect**: React Flow `onConnect` → Zustand `addTransition(source, target, [""])` (empty symbol, user edits label)
- **On delete**: React Flow `onNodesDelete` / `onEdgesDelete` → Zustand `deleteState` / `deleteTransition`
- React Flow node `id` === Zustand state `id`; edge `id` === Zustand transition `id`
- All DFA data (names, start/accept flags, symbols) lives in Zustand; React Flow nodes/edges are thin projections

### 6. Theme System

- All color tokens defined as CSS custom properties on `:root` and `[data-theme="dark"]`
- Tokens reference design.md color table exactly (e.g., `--color-background: #FFFFFF` light, `#161616` dark)
- `useTheme` hook reads/writes `data-theme` attribute on `<html>` and syncs to localStorage
- The `0.3s ease-in-out` transition is applied to `background-color`, `color`, `border-color`, `fill`, `stroke` on `*` (or targeted elements) via CSS
- No JavaScript animation library needed for theme switching — pure CSS transition on custom properties

### 7. Auto-Generated Explanations

A simple pattern-matching function that inspects the DFA structure:
```typescript
function generateExplanation(dfa: DFA): string;
```
- Detects known patterns by analyzing transition topology: ends-with-substring, even-count-of-symbol, divisible-by-N, contains-substring, starts-with-substring
- Falls back to: "This DFA has {N} states with alphabet {Σ}. It accepts strings that end in state(s) {F}."
- Runs on every DFA change; result cached by DFA hash

### 8. Import / Export

- **Export JSON**: `JSON.stringify(dfa)` → download as `.json` file
- **Export PNG**: Use React Flow's `getNodesBounds()` + `toPng()` from `@xyflow/react` utility (or html-to-image library)
- **Export SVG**: Serialize the React Flow SVG container directly
- **Import JSON**: FileReader reads `.json`, validates schema, replaces entire DFA model via Zustand

### 9. React Flow Viewport State

React Flow's internal viewport (zoom, pan, transform) is NOT stored in Zustand — it stays in React Flow's internal state via `useReactFlow`. The only external control needed is `fitView` (via the zoom controls toolbar button), which calls `reactFlowInstance.fitView()`.

### 10. Example Loading

5 pre-built DFA definitions (hardcoded TypeScript objects) for the Examples page. Each example has: `id`, `title`, `description`, `alphabet`, `dfa: DFA`, `acceptedExamples: string[]`, `rejectedExamples: string[]`. Clicking "Load in Simulator" navigates to `/simulator` and passes the example DFA into the store (e.g., via URL state parameter or by setting the store before navigation).

---

## Other Key Decisions

### Routing

Next.js App Router with 4 routes:
- `/` — Home page
- `/simulator` — Simulator workspace
- `/examples` — Examples gallery
- `/learn` — Theory reference

Client-side navigation via Next.js `<Link>` for instant transitions. No SSR needed — the app is entirely client-side interactive.

### React Flow Configuration

- `nodeTypes: { dfaState: DFAStateNode }}`
- `edgeTypes: { dfaTransition: DFATransitionEdge }}`
- `connectionMode: ConnectionMode.Loose` (handles on all 4 sides)
- `snapToGrid: true`, `snapGrid: [24, 24]`
- `deleteKeyCode: ["Delete", "Backspace"]`
- `multiSelectionKeyCode: "Shift"`
- `fitView: true` on initial mount
- `minZoom: 0.2`, `maxZoom: 2`
- `defaultEdgeOptions: { type: "dfaTransition", animated: false }}`
- Minimap: `nodeColor` callback returns color based on state type (start=blue, accept=black, normal=gray)

### Accessibility

- All interactive elements have visible focus rings (2px Border Focus, 2px offset)
- Canvas nodes are focusable via Tab key and have `aria-label` describing state name and type
- Simulation status announced via `aria-live="polite"` region
- Color is never the sole indicator — acceptance uses ✓/✗ text + color, active state uses pulse + color
- Keyboard shortcuts modal accessible via "?" key or help button
- WCAG AA contrast ratios maintained for all text/background pairs in both themes

### Performance

- React Flow's built-in viewport culling renders only visible nodes/edges
- `React.memo` on DFAStateNode and DFATransitionEdge to prevent re-renders during simulation of unchanged elements
- Zustand selectors used to subscribe components to only the state slices they need
- Framer Motion `LazyMotion` with `domAnimation` feature to avoid loading the full animation library
- Learn page content uses static rendering (no hydration overhead for the theory content)
- Fonts loaded with `font-display: swap` to prevent FOIT
