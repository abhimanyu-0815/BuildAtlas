# BuildAtlas Design System
## "Authoritative Engineering Command Center"

---

## DESIGN PHILOSOPHY

BuildAtlas is a **mission-critical intelligence platform** for infrastructure planning. The interface must convey precision, trustworthiness, and professional authority without resorting to gimmicks or trendy aesthetics.

**Core Principles:**
1. **Data Integrity First** — Every visualization, input, and output must feel deterministic and auditable
2. **Expert Focus** — Designed for engineers, architects, planners who need answers without friction
3. **Progressive Disclosure** — Simple at glance, complex when needed
4. **Spatial Clarity** — Clear distinction between input zones, analysis views, and results
5. **Minimal Decoration** — Every visual element serves analysis, not aesthetics

---

## GLOBAL ARCHITECTURE

### Navigation Model: **Workspace-Based Interface**

Unlike traditional SaaS (sidebar + content), BuildAtlas uses an **analysis workspace paradigm**:

```
╔════════════════════════════════════════════════════════════════╗
║  [BuildAtlas] ProjectName v1.2    [+ New Analysis]  [Account] ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  ┌─ ANALYSIS TABS ──────────────────────────────────────────┐ ║
║  │ [Cost Analysis]  [Schedule]  [Risk Profile]  [Scenarios] │ ║
║  ├──────────────────────────────────────────────────────────┤ ║
║  │                       MAIN WORKSPACE                      │ ║
║  │                                                           │ ║
║  │  [Module-Specific UI — See Below]                        │ ║
║  │                                                           │ ║
║  │                                                           │ ║
║  └──────────────────────────────────────────────────────────┘ ║
║                                                                ║
║  ┌─ INSIGHTS PANEL (Right, Collapsible) ───────────────────┐ ║
║  │ • Key Metrics                                            │ ║
║  │ • Alerts & Recommendations                              │ ║
║  │ • Comparison Stats                                       │ ║
║  └──────────────────────────────────────────────────────────┘ ║
╚════════════════════════════════════════════════════════════════╝
```

**Rationale:**
- Mimics CAD workspaces, AutoCAD palettes, and professional tools
- Tabs represent different analytical perspectives on same project
- Right panel provides contextual intelligence without modal dialogs
- Top nav is minimal (logo, project name, quick actions, account)
- Reduces navigation depth and modal fatigue

---

## COLOR SYSTEM

### Semantic Palette (NOT trendy gradients)

```
NEUTRAL FOUNDATION (Backgrounds & Text):
├─ bg-charcoal:      #0f172a   (main background)
├─ bg-slate-900:     #1a202c   (elevated panels)
├─ bg-slate-800:     #2d3748   (cards)
├─ text-gray-300:    #d1d5db   (primary text)
├─ text-gray-400:    #9ca3af   (secondary text)
└─ text-gray-500:    #6b7280   (tertiary, de-emphasized)

SEMANTIC COLORS (Meaning, Not Decoration):
├─ COST/BUDGET IMPACT (Amber spectrum):
│  ├─ amber-500:     #f59e0b   (primary cost indicator)
│  ├─ amber-600:     #d97706   (elevated/alert cost)
│  └─ amber-900:     #78350f   (background tint)
│
├─ RISK/FAILURE (Red spectrum):
│  ├─ red-500:       #ef4444   (critical risk)
│  ├─ red-400:       #f87171   (warning risk)
│  └─ red-900:       #7f1d1d   (background tint)
│
├─ SUCCESS/SAFETY (Emerald spectrum):
│  ├─ emerald-500:   #10b981   (safe, positive)
│  ├─ emerald-400:   #34d399   (accent safe)
│  └─ emerald-900:   #064e3b   (background tint)
│
├─ DATA/ANALYSIS (Cyan/Teal spectrum):
│  ├─ cyan-500:      #06b6d4   (primary accent, data)
│  ├─ cyan-400:      #22d3ee   (highlights)
│  ├─ teal-500:      #14b8a6   (secondary accent)
│  └─ cyan-900:      #164e63   (background tint)
│
└─ RESILIENCE/STRUCTURAL (Purple spectrum):
   ├─ purple-500:    #a855f7   (structural health)
   ├─ violet-500:    #7c3aed   (advanced metrics)
   └─ purple-900:    #4c0519   (background tint)

UTILITY COLORS:
├─ Border:          rgba(0, 212, 255, 0.15)   (accent borders)
├─ Divider:         rgba(229, 231, 235, 0.06) (subtle separators)
└─ Overlay:         rgba(0, 0, 0, 0.6)       (modals, focus)
```

**Usage Rules:**
- Cost/Budget visualizations: primary amber, with emerald overlay for surplus
- Risk displays: red for active risks, gray for mitigated
- Data charts: cyan grids/axes, semantic content colors
- Status badges: emerald (safe) / amber (caution) / red (critical)
- Avoid mixing multiple primaries in single view

---

## TYPOGRAPHY SYSTEM

```
TYPEFACE STACK (for implementation):
├─ Headings: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
│  (Fallback to native system fonts for precision and consistency)
├─ Body:     "Inter", -apple-system, sans-serif
└─ Mono:     "Fira Code", "IBM Plex Mono", monospace
   (For technical values, coordinates, calculations)

SCALE & WEIGHTS:

Display (Page Title):
├─ Font Size: 32px / 40px
├─ Line Height: 1.2
├─ Weight: 600 (semibold)
├─ Letter Spacing: -0.02em
└─ Usage: Page/module titles, major section headers

Heading 1 (Section):
├─ Font Size: 24px
├─ Weight: 600
├─ Usage: Card headers, major groupings

Heading 2 (Subsection):
├─ Font Size: 18px
├─ Weight: 600
├─ Usage: Form labels, chart titles

Body Large (Prominent):
├─ Font Size: 16px
├─ Line Height: 1.6
├─ Weight: 400
└─ Usage: Key metrics, input values, prominent text

Body Regular:
├─ Font Size: 14px
├─ Line Height: 1.6
├─ Weight: 400
└─ Usage: Standard paragraph, descriptions, table content

Body Small (Secondary):
├─ Font Size: 12px
├─ Line Height: 1.5
├─ Weight: 400
├─ Color: text-gray-400
└─ Usage: Timestamps, metadata, helper text

Mono (Technical):
├─ Font Size: 13px
├─ Font Weight: 500
├─ Letter Spacing: 0.04em
└─ Usage: Calculated costs, coordinates, model outputs
```

---

## COMPONENT SYSTEM

### 1. CARD / PANEL

**Purpose:** Container for grouped analysis, inputs, or results

```
Design Rules:
├─ Border: 1px solid rgba(0, 212, 255, 0.15)
├─ Background: #1a202c
├─ Padding: 24px (32px for major panels)
├─ Border Radius: 8px (subtle, not excessive)
├─ Shadow: 0 4px 12px rgba(0, 0, 0, 0.4) (depth without glass effect)
├─ No glassmorphism — solid background
└─ Hover State: Border color increases to rgba(0, 212, 255, 0.25)

Structure:
├─ [CARD HEADER] — Title + Controls
│  ├─ Font: Heading 2, semibold
│  ├─ Color: text-gray-300
│  └─ Bottom border: 1px divider
├─ [CARD BODY] — Content
│  └─ Padding: 16px 0 (top/bottom only, sides inherit)
└─ [CARD FOOTER] (optional) — Actions or metadata
   ├─ Font: Body Small
   ├─ Border: 1px divider (top)
   └─ Action buttons: right-aligned
```

### 2. INPUT CONTROLS

**Purpose:** Gather project parameters

```
Unified Input Style:
├─ All inputs (text, select, number, checkbox): consistent visual treatment
├─ Height: 40px (standard), 48px (large)
├─ Padding: 12px 16px
├─ Border: 1px solid rgba(0, 212, 255, 0.2)
├─ Border Radius: 6px
├─ Background: rgba(0, 0, 0, 0.3)
├─ Text Color: text-gray-300
├─ Placeholder: text-gray-500 (40% opacity)
├─ Focus: Border transitions to rgba(0, 212, 255, 0.5), glow effect
│  └─ Box-shadow: 0 0 12px rgba(0, 212, 255, 0.15)
└─ Disabled: opacity 0.5, cursor not-allowed

Label & Helper:
├─ Label Font: Body Small, text-gray-400, 6px margin-bottom
├─ Helper Text: 12px, text-gray-500, italic, below input
└─ Error State: Border turns red-400, error message in red-400

Checkbox & Radio:
├─ Size: 20px × 20px
├─ Border: 2px solid rgba(0, 212, 255, 0.3)
├─ Border Radius: 4px (checkbox) / 50% (radio)
├─ Checked: Background cyan-500, border cyan-500
└─ Label: Adjacent, Body Small, clickable area 24px
```

### 3. DATA VISUALIZATION (Charts)

**Purpose:** Present analysis results with clarity

```
Chart Container:
├─ Aspect Ratio: Responsive (16:9 or 4:3)
├─ Min Height: 300px
├─ Padding: 16px (internal)
├─ Background: transparent (inherits card)
└─ Border: subtle grid lines only

Axes & Labels:
├─ Grid Lines: rgba(0, 212, 255, 0.08) (very subtle)
├─ Axis Stroke: rgba(0, 212, 255, 0.2) (1px)
├─ Tick Labels: text-gray-400, 12px, aligned clearly
├─ Axis Label: text-gray-300, 13px, bold
└─ Units: Always included (₹, months, %, etc.)

Color Coding:
├─ Primary Series: cyan-500 (data/analysis)
├─ Cost: amber-500
├─ Risk: red-500
├─ Safe/Success: emerald-500
├─ Secondary: purple-500
└─ Gradient fills: Use sparingly (only for stacked areas, high contrast)

Tooltips:
├─ Background: #0f172a with border cyan-500
├─ Text: High contrast, 13px, mono for values
├─ Padding: 12px 16px
├─ Pointer: sharp triangle, not rounded
├─ Delay: 200ms (reduce jank on hover)
└─ Z-index: 1000 (always above)

Legend:
├─ Position: Bottom or right edge
├─ Font: 12px, text-gray-400
├─ Squares: 12px × 12px, filled semantic colors
├─ Line length: 16px
└─ Spacing: 24px between items
```

### 4. BADGES & STATUS INDICATORS

**Purpose:** Quick visual communication of state

```
Badge (Inline Status):
├─ Padding: 4px 12px
├─ Border Radius: 4px
├─ Font: 11px, semibold, uppercase, letter-spacing +0.05em
├─ Color Scheme:
│  ├─ Success: bg-emerald-900, text-emerald-300
│  ├─ Warning: bg-amber-900, text-amber-300
│  ├─ Critical: bg-red-900, text-red-300
│  └─ Info: bg-cyan-900, text-cyan-300
└─ No fill animation (static)

Status Light (Real-time indicator):
├─ Size: 8px × 8px (compact) or 12px × 12px (prominent)
├─ Border Radius: 50%
├─ Success: bg-emerald-500, box-shadow: 0 0 12px rgba(16, 185, 129, 0.4)
├─ Warning: bg-amber-500, box-shadow: 0 0 12px rgba(245, 158, 11, 0.4)
├─ Critical: bg-red-500, box-shadow: 0 0 12px rgba(239, 68, 68, 0.4)
└─ Pulse animation: 2s loop, opacity 1.0 → 0.6 → 1.0 (subtle, not jarring)
```

### 5. DATA TABLE

**Purpose:** Display detailed breakdowns (e.g., cost itemization)

```
Table Structure:
├─ Header Row: bg-slate-800, text-gray-300, weight 600
├─ Body Rows: alternate bg (transparent, rgba(0, 212, 255, 0.03))
├─ Borders: horizontal dividers only, rgba(0, 212, 255, 0.08)
├─ Padding: 16px 20px (cells)
├─ Font: 14px, text-gray-300 (data), 12px secondary
├─ Numbers: right-aligned, monospace
└─ Hover Row: bg-slate-800 (subtle, 100ms transition)

Total Row:
├─ Font: 15px, semibold
├─ Background: rgba(0, 212, 255, 0.1) (light bg)
├─ Border: 1px top + bottom rgba(0, 212, 255, 0.2)
└─ Text Color: cyan-400 (emphasis)

Actions (if applicable):
├─ Icon buttons: 36px × 36px, transparent bg
├─ Hover: bg-slate-700
├─ Right-aligned in row
└─ Icon: 16px, text-gray-400
```

### 6. BUTTONS

**Purpose:** Call-to-action and commands

```
Primary Button (Analysis/Submit):
├─ Background: cyan-500
├─ Text: white, 14px semibold
├─ Padding: 12px 28px (height ~44px)
├─ Border: none
├─ Border Radius: 6px
├─ Hover: bg-cyan-600 (darken by 1 step)
├─ Active/Loading: bg-cyan-700, spinner overlay
└─ Disabled: opacity 0.4, cursor not-allowed

Secondary Button (Alternative):
├─ Background: rgba(0, 212, 255, 0.1)
├─ Text: text-cyan-400, 14px semibold
├─ Border: 1px solid rgba(0, 212, 255, 0.3)
├─ Hover: bg-cyan-900, border-cyan-400
└─ Disabled: opacity 0.4

Danger Button (Delete/Destructive):
├─ Background: rgba(239, 68, 68, 0.1)
├─ Text: text-red-400
├─ Border: 1px solid rgba(239, 68, 68, 0.3)
├─ Hover: bg-red-900, border-red-400
└─ Requires confirmation

Icon Button (Compact):
├─ Size: 40px × 40px
├─ Background: transparent
├─ Icon: 18px, text-gray-400
├─ Hover: bg-slate-800, icon → text-gray-300
└─ Tooltip (on hover): 14px, dark background

Button Group (e.g., module tabs):
├─ Background: transparent
├─ Each button: padding 12px 20px, no borders
├─ Active button: text-cyan-400, bottom border 2px cyan-500
├─ Inactive button: text-gray-400, hover → text-gray-300
└─ Spacing: 32px gap
```

### 7. FORM FIELD GROUP (Combined)

```
│ Label: [Safety & Compliance Level]  [?] Help Icon
├─ Text: 12px, text-gray-400
│
│ ┌─ Input Field ──────────────────────┐
│ │ [Select / Range Slider / Number]  │
│ └────────────────────────────────────┘
│
│ Helper Text: "0=Basic, 5=Maximum Safety/Seismic"
└─ Font: 11px, text-gray-500, italic
```

### 8. ALERT / NOTIFICATION

**Purpose:** Communicate issues, warnings, important information

```
Alert Container:
├─ Padding: 16px 20px
├─ Border-left: 4px solid (semantic color)
├─ Background: semantic color 900
├─ Border Radius: 4px
├─ Font: 14px, text-gray-300
└─ Icon: 20px, left-aligned, semantic color

Types:
├─ Success: border/icon emerald-500, bg-emerald-900
├─ Warning: border/icon amber-500, bg-amber-900
├─ Error: border/icon red-500, bg-red-900
└─ Info: border/icon cyan-500, bg-cyan-900

Dismissible Alert:
└─ X button: 24px × 24px, right-aligned, fades out on click
```

### 9. COLLAPSIBLE SECTION (Progressive Disclosure)

```
┌─ HEADER (Clickable) ──────────────────────────────────┐
│ [▶] Section Title              [Brief Description]    │
├──────────────────────────────────────────────────────┤
│ [Content expands/collapses with 150ms transition]    │
│                                                       │
│ [Form fields / Data / Details shown here]            │
└──────────────────────────────────────────────────────┘

States:
├─ Collapsed: [▶] (chevron right)
├─ Expanded: [▼] (chevron down)
├─ Hover: bg-slate-800
└─ Transition: max-height + opacity, 150ms ease-out
```

### 10. RIGHT SIDEBAR (Insights Panel)

```
┌────────────────────────────────┐
│  INSIGHTS        [Hide >]      │ (40% of screen width, collapsible)
├────────────────────────────────┤
│                                │
│ KEY METRICS                    │
│ ├─ Estimated Cost: ₹45.2Cr    │
│ ├─ Timeline: 18 months        │
│ └─ Risk Level: HIGH           │
│                                │
│ [Divider]                      │
│                                │
│ ALERTS & INSIGHTS             │
│ ├─ ⚠ Budget Overrun: +21%    │
│ ├─ • 3 high-risk zones        │
│ └─ ✓ Schedule Achievable      │
│                                │
│ [Divider]                      │
│                                │
│ RECOMMENDATIONS               │
│ ├─ Consider steel over RCC    │
│ └─ Mitigation: Add 3 workers  │
│                                │
└────────────────────────────────┘
```

---

## ANIMATION & MICRO-INTERACTIONS

**Philosophy:** Animate only for clarity and feedback, never decoration

```
TRANSITIONS:
├─ Panel/Modal Open: 150ms ease-out (scale 0.95 → 1.0)
├─ Collapse/Expand: 150ms ease-out (max-height)
├─ Hover State: 100ms ease-out (color, shadow)
├─ Loading Spinner: 2s linear (continuous, subtle)
├─ Status Light Pulse: 2s ease-in-out (opacity flicker)
└─ Chart Data Update: 300ms ease (smooth re-render)

LOADING STATES:
├─ Action Button: Spinner replaces text, button darkens
├─ Full Analysis: Loading bar at top of workspace (3s – 60s)
├─ Chart Auto-Refresh: Skeleton loader matching data shape
└─ No spinning icons except status lights

FEEDBACK:
├─ Button Click: Brief color shift + mouse cursor feedback
├─ Input Focus: Glow effect (box-shadow), border color shift
├─ Form Submission: Success toast (bottom-right, auto-dismiss 4s)
├─ Error: Alert + field shake (50ms, 2-3 pixels)
└─ Data Copy: Tooltip "Copied!" (2s fade out)

HOVER EFFECTS:
├─ Cards: Border opacity increase, shadow enhancement
├─ Buttons: 1 shade darker, subtle lift (shadow expansion)
├─ Table Rows: Background color fade-in
├─ Chart Areas: Tooltip + line highlighting
└─ Icons: Color fade (gray → cyan)
```

---

## LAYOUT TEMPLATES BY MODULE

### A. COST ESTIMATOR

```
┌──────────────────────────────────────────────┬──────────────────┐
│ INPUTS (Left 60%)                            │ KEY METRICS      │
├──────────────────────────────────────────────┤ • Total: ₹45.2Cr │
│                                              │ • vs Budget: +21%│
│ ┌─ BASIC INFO ──────────────────────┐       │ • Status: ALERT  │
│ │ Building Type: [Residential ▼]    │       │                  │
│ │ Area (m²): [5000]                 │       │ [Insights Panel] │
│ │ Floors: [5]                       │       │ • Budget Overrun │
│ │ Budget (INR): [₹5,000,000]        │       │ • Approve now?   │
│ └──────────────────────────────────┘       │                  │
│                                              │                  │
│ ┌─ MATERIALS (Expandable) ──────────┐       │                  │
│ │ [▶] Click to expand               │       │                  │
│ └──────────────────────────────────┘       │                  │
│                                              │                  │
│ ┌─ STRUCTURAL (Expandable) ─────────┐       │                  │
│ │ [▼] Expanded                      │       │                  │
│ │ Concrete Grade: [M40 ▼]           │       │                  │
│ │ Steel Type: [TMT Fe500 ▼]         │       │                  │
│ └──────────────────────────────────┘       │                  │
│                                              │                  │
│ [Estimate Cost] (Full width button)         │                  │
│                                              │                  │
├──────────────────────────────────────────────┤                  │
│ COST BREAKDOWN (After estimation)            │                  │
│                                              │                  │
│ ┌─ Itemized Table ──────────────────┐      │                  │
│ │ Materials    ₹12,300,000          │      │                  │
│ │ Labor        ₹8,500,000           │      │                  │
│ │ Equipment    ₹5,200,000           │      │                  │
│ │ Permits      ₹1,800,000           │      │                  │
│ │ Contingency  ₹4,200,000           │      │                  │
│ │ ─────────────────────────────────  │      │                  │
│ │ TOTAL        ₹32,000,000          │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
│ ┌─ Cost Distribution Chart ─────────┐      │                  │
│ │ [Horizontal bar chart, cyan/amber] │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
└──────────────────────────────────────────────┴──────────────────┘
```

### B. SCHEDULE GENERATOR

```
┌──────────────────────────────────────────────┬──────────────────┐
│ PROJECT PHASES & TIMELINE                     │ SUMMARY          │
├──────────────────────────────────────────────┤ • Total: 18 mo   │
│                                              │ • Critical PathM │
│ ┌─ PHASE BREAKDOWN ─────────────────┐       │ • 94% Complete   │
│ │ Foundation (Critical Path)        │       │                  │
│ │ [████████░░] 4 months             │       │ [Timeline View]  │
│ │ Start: Jan 2026  End: Apr 2026    │       │                  │
│ │                                   │       │                  │
│ │ Superstructure                    │       │                  │
│ │ [░░░░░░░░░░] 6 months             │       │                  │
│ │ Start: May 2026  End: Oct 2026    │       │                  │
│ │                                   │       │                  │
│ │ Finishing & MEP                   │       │                  │
│ │ [░░░░░░░░░░] 5 months             │       │                  │
│ │ Start: Sep 2026  End: Jan 2027    │       │                  │
│ │                                   │       │                  │
│ │ Commissioning                     │       │                  │
│ │ [░░░░░░░░░░] 3 months             │       │                  │
│ │ Start: Nov 2026  End: Jan 2027    │       │                  │
│ └──────────────────────────────────┘       │                  │
│                                              │                  │
│ ┌─ GANTT CHART (Scrollable) ────────┐      │                  │
│ │ [Horizontal timeline visualization]       │                  │
│ │ [Shows dependencies, critical path] │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
│ ┌─ RISK FACTORS ───────────────────┐      │                  │
│ │ ⚠ Monsoon delays: -2 months      │      │                  │
│ │ • Labor availability: -1 month   │      │                  │
│ │ ✓ Material deliveries: On track  │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
└──────────────────────────────────────────────┴──────────────────┘
```

### C. FAILURE PREDICTOR

```
┌──────────────────────────────────────────────┬──────────────────┐
│ RISK ANALYSIS BY FAILURE MODE                │ OVERALL RISK     │
├──────────────────────────────────────────────┤ SCORE: 28%       │
│                                              │ (MODERATE)       │
│ ┌─ STRUCTURAL FAILURE ──────────────┐       │                  │
│ │ Probability: 12%                  │       │ [Risk Gauge]     │
│ │ [════════░░] Moderate             │       │ 0%      50%    100%
│ │ Impact: High $$$                  │       │ ├─────○─────┤   │
│ │                                   │       │ GREEN  YELLOW RED │
│ │ Mitigation:                       │       │                  │
│ │ ☑ Increase concrete grade M50    │       │                  │
│ │ ☑ Add 15% more steel reinforce   │       │                  │
│ │ ☐ Hire structural engineer       │       │                  │
│ └──────────────────────────────────┘       │                  │
│                                              │                  │
│ ┌─ WEATHER/FLOODING RISK ───────────┐      │                  │
│ │ Probability: 18%                  │      │ [Mitigation Box] │
│ │ [█████████░] Moderate             │      │ • Status: 2 of 3 │
│ │ Impact: Medium $$                 │      │ • Cost: ₹15L    │
│ │                                   │      │ • Timeline: 2 mo │
│ │ Mitigation:                       │      │ • Priority: High │
│ │ ☑ Elevated drainage system       │      │                  │
│ │ ☐ Retaining walls (Site survey)  │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
│ ┌─ LABOR CONFLICT/DELAY ────────────┐      │                  │
│ │ Probability: 8%                   │      │                  │
│ │ [████░░░░░] Low                   │      │                  │
│ │ Impact: Low $                     │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
│ ┌─ COST OVERRUN ────────────────────┐      │                  │
│ │ Probability: 32%                  │      │                  │
│ │ [████████░░] Moderate             │      │                  │
│ │ Impact: Medium $$                 │      │                  │
│ │ Threshold: ₹45Cr                   │      │                  │
│ └──────────────────────────────────┘      │                  │
│                                              │                  │
└──────────────────────────────────────────────┴──────────────────┘
```

### D. LOCATION MAP

```
┌──────────────────────────────────────────────────────────────────┐
│ LOCATION ANALYSIS                                                ║
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│ ┌─ ADDRESS SEARCH ──────────┐                                    │
│ │ [Enter address or coords] │                                    │
│ │ [Search] [Use Current]    │                                    │
│ └───────────────────────────┘                                    │
│                                                                   │
│ ┌───────────────────────────── INTERACTIVE MAP ─────────────────┐│
│ │                                                              ││
│ │     [Google Maps Canvas - Responsive]                       ││
│ │     • Site marker (primary)                                 ││
│ │     • Infrastructure symbols (hospitals, schools, etc.)     ││
│ │     • Elevation shading (terrain)                           ││
│ │     • Risk zones (flood hazard, seismic)                    ││
│ │                                                              ││
│ └──────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ NEARBY INFRASTRUCTURE ─────────────────────────────────────┐ │
│ │ ┌─ Hospitals (5 within 5km)                            [▶]┐│ │
│ │ │ • Apollo Hospital                         2.3 km         ││ │
│ │ │ • City Medical Center                    3.8 km         ││ │
│ │ └──────────────────────────────────────────────────────────┘ │
│ │ ┌─ Schools (8 within 5km)                            [▶]┐ │
│ │ │ • Central High School                    1.5 km         │ │
│ │ │ • Bright Kids Academy                    2.1 km         │ │
│ │ └──────────────────────────────────────────────────────────┘ │
│ │ ┌─ Public Transport (6 stations)                     [▶] ┐ │
│ │ │ • Metro Station A                        0.8 km        │ │
│ │ │ • Bus Hub                                1.2 km        │ │
│ │ └──────────────────────────────────────────────────────────┘ │
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ LOCATION RISK SUMMARY ───────────────────────────────────────┐│
│ │ Flood Hazard: LOW       Seismic Zone: MODERATE    Access: ✓  ││
│ │ Accessibility: Good     Surrounding Development: Medium        │
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

### E. AI COPILOT CHAT

```
┌──────────────────────────────────────────────────────────────────┐
│ BUILDATLAS COPILOT        [?] Help [Settings]                    │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│ ┌─ CONVERSATION HISTORY ────────────────────────────────────────┐│
│ │                                                              ││
│ │ You:                                                        ││
│ │ "How do I reduce cost without affecting schedule?"          ││
│ │                                                              ││
│ │ Copilot:                                                    ││
│ │ Based on your Cost Estimator analysis:                      ││
│ │ • Labor is 27% of total → consider skilled team optimization
│ │ • Material cost (₹12.3Cr) → negotiate bulk rates            ││
│ │ • Equipment rental → evaluate purchase-lease hybrid          ││
│ │                                                              ││
│ │ Timeline impact: Minimal (1-2 week delay possible)           ││
│ │                                                              ││
│ │ You:                                                        ││
│ │ "What if we use steel instead of RCC?"                      ││
│ │                                                              ││
│ │ Copilot:                                                    ││
│ │ Switching from RCC Frame to Steel Frame:                    ││
│ │                                                              ││
│ │ Cost Impact:   +8-12% (₹3.2Cr-3.8Cr additional)             ││
│ │ Timeline:      -3-4 months (faster assembly)                ││
│ │ Structural:    Better seismic performance                   ││
│ │ Construction:  Reduced on-site curing time                  ││
│ │                                                              ││
│ │ Recommendation: Steel favorable for 18-month target          ││
│ │                                                              ││
│ └──────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ INPUT BOX ────────────────────────────────────────────────────┐│
│ │ [Type question or describe scenario...]                     ││
│ │                                            [Submit ↗] [📎]   ││
│ │ Tip: Reference specific modules (Cost, Schedule, Risk)      ││
│ └──────────────────────────────────────────────────────────────┘│
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

### F. WHAT-IF COMPARISON

```
┌──────────────────────────────────────────────────────────────────┐
│ SCENARIO COMPARISON                                              │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│ ┌─ BASE SCENARIO                ┐  ┌─ ALTERNATIVE              ┐│
│ │ (Current Analysis)             │  │ [Edit] [Clone]            ││
│ │                                │  │                            ││
│ │ Building Type: Residential     │  │ Building Type: Mixed-Use  ││
│ │ Area: 5,000 m²                 │  │ Area: 5,200 m²            ││
│ │ Floors: 5                      │  │ Floors: 7                 ││
│ │ Material: RCC Frame            │  │ Material: Steel Frame     ││
│ │ Safety Level: 4                │  │ Safety Level: 5           ││
│ │                                │  │                            ││
│ └────────────────────────────────┘  └────────────────────────────┘│
│                                                                   │
│ ┌─ COST COMPARISON ──────────────────────────────────────────────┐│
│ │                BASE              ALTERNATIVE      DELTA         ││
│ │ Materials    ₹12.3Cr     vs      ₹13.2Cr       +₹0.9Cr (+7%)  ││
│ │ Labor        ₹8.5Cr      vs      ₹9.2Cr        +₹0.7Cr (+8%)  ││
│ │ Equipment    ₹5.2Cr      vs      ₹4.8Cr        -₹0.4Cr (-8%)  ││
│ │ ─────────────────────────────────────────────────────────────  ││
│ │ TOTAL        ₹32.0Cr     vs      ₹33.8Cr       +₹1.8Cr (+5%)  ││
│ └────────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ SCHEDULE COMPARISON ──────────────────────────────────────────┐│
│ │                BASE              ALTERNATIVE      DELTA         ││
│ │ Total Duration  18 months  vs      21 months     +3 months     ││
│ │ Critical Path   Foundation  vs      Finishing     -1 month     ││
│ │ Risk Score      28%         vs      34%           +6%          ││
│ └────────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ VISUAL COMPARISON (Bar Charts) ────────────────────────────────┐│
│ │ [Side-by-side chart: Base vs Alternative]                    ││
│ └────────────────────────────────────────────────────────────────┘│
│                                                                   │
│ [← Back to Analysis]    [Approve Alternative]    [Save Scenario] │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## IMPLEMENTATION GUIDANCE (React + Tailwind)

### Recommended Component Structure

```javascript
// Core Layout
src/layouts/
├─ AppLayout.jsx                 // Main workspace container
├─ TopNavigation.jsx             // Header bar (logo, account, quick actions)
├─ AnalysisTabs.jsx              // Tab switcher for modules
├─ RightSidebar.jsx              // Collapsible insights panel
└─ AnalysisWorkspace.jsx         // Main content area

// Reusable Components
src/components/
├─ Card.jsx                      // Base card container
├─ SectionHeader.jsx             // Collapsible section headers
├─ InputField.jsx                // Unified input wrapper
├─ FormFieldGroup.jsx            // Label + Input + Helper
├─ DataTable.jsx                 // Standardized table
├─ Badge.jsx                     // Status badges
├─ Alert.jsx                     // Alert container
├─ ChartContainer.jsx            // Responsive chart wrapper
├─ StatusLight.jsx               // Pulsing status indicator
├─ Button.jsx                    // Unified button styles
└─ Tooltip.jsx                   // Lightweight tooltips

// Module Components
src/components/modules/
├─ CostEstimator/                // Cost analysis
├─ ScheduleGenerator/            // Timeline planning
├─ FailurePredictor/            // Risk analysis
├─ ResilienceScore/             // Building resilience
├─ BlueprintGenerator/          // Floor plans
├─ LocationMap/                 // Geospatial analysis
├─ CopilotChat/                 // AI assistant
└─ WhatIfComparison/            // Scenario analysis
```

### CSS Architecture

**Use CSS superset (SCSS/PostCSS) with:**
- CSS custom properties for semantic colors
- Utility classes for spacing, flex, grid
- Scoped component styles (no global pollution)
- Design tokens file for consistency

```scss
// design-tokens.scss
:root {
  --color-bg-charcoal: #0f172a;
  --color-bg-slate-900: #1a202c;
  --color-text-primary: #d1d5db;
  --color-accent-primary: #06b6d4;
  --color-cost: #f59e0b;
  --color-risk: #ef4444;
  --color-safe: #10b981;
  
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  
  --radius-sm: 4px;
  --radius-md: 8px;
  
  --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 12px 32px rgba(0, 0, 0, 0.5);
  
  --transition-fast: 100ms ease-out;
  --transition-base: 150ms ease-out;
  --transition-slow: 300ms ease-out;
}
```

### Tailwind Configuration

If using Tailwind, extend default config:

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        'charcoal': '#0f172a',
        'semantic-cost': '#f59e0b',
        'semantic-risk': '#ef4444',
        'semantic-safe': '#10b981',
        'semantic-data': '#06b6d4',
      },
      boxShadow: {
        'panel': '0 4px 12px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 12px rgba(0, 212, 255, 0.15)',
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 2s ease-in-out infinite',
      },
    },
  },
};
```

---

## CRITICAL DO's AND DON'Ts

### DO:
✅ Invest in typography hierarchy — correct font sizes signal importance  
✅ Use whitespace aggressively — don't jam content  
✅ Make interactive elements obvious — buttons, inputs, links must be clear  
✅ Test on 1440p and 4K screens — information density matters  
✅ Provide clear edit/export capabilities — engineers need to use results  
✅ Show uncertainty where it exists — "±15% confidence" is better than false precision  
✅ Design for dark backgrounds first (less eye strain for analysts)  

### DON'T:
❌ Use gradients for gradients' sake — only for semantic meaning  
❌ Over-animate — every transition should have purpose  
❌ Hide critical information behind modals — use panels and drawers  
❌ Mix aesthetic trends (glassmorphism + neumorphism + shadows)  
❌ Create ambiguous icons — labels > icons alone  
❌ Ignore accessibility (WCAG AA minimum) — contrast matters  
❌ Load data without loading indicators — users must know what's happening  

---

## NEXT STEPS: IMPLEMENTATION ROADMAP

**Phase 1 (Week 1):** Design System + Layout Foundation
- Implement CSS variables & semantic color tokens
- Create AppLayout, TopNav, RightSidebar components
- Design base Card, Button, Input component library

**Phase 2 (Week 2):** Re-design Core Modules (Cost, Schedule, Risk)
- Update CostEstimator with new layout template
- Redesign ScheduleGenerator with Gantt-style visualization
- Redesign FailurePredictor with risk gauge + mitigation panels

**Phase 3 (Week 3):** Secondary Modules + Polish
- Update remaining modules (Resilience, Blueprint, Location, Chat, Comparison)
- Implement micro-interactions, loading states, transitions
- Complete accessibility auditand WCAG compliance

**Phase 4 (Week 4):** Refinement & Performance
- Chart optimization (Recharts performance)
- Mobile responsiveness (if required)
- Final visual polish and animation tuning

---

## DESIGN RATIONALE: Why This Approach

This design:

1. **Respects User Expertise** — engineers don't need hand-holding; interface assumes competence
2. **Prioritizes Information** — data visualization is the hero, not decorative elements
3. **Enables Speed** — tabs, collapse, search, keyboard shortcuts all reduce friction
4. **Separates Concerns** — input zone (left), analysis zone (center), insights zone (right)
5. **Scales Professionally** — upgradeable to collaboration, team features, deployment
6. **Avoids Trends** — timeless geometric Sans-serif, semantic colors, clean grids will age well
7. **Builds Trust** — high contrast, clear labeling, transparent calculations = credibility

---

**Status:** Ready for Phase 1 implementation
**Owner:** Frontend Architecture Lead
**Timeline:** 4-week full redesign + deployment

