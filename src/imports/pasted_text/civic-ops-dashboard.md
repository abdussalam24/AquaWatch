This is NOT a typical dark-mode AI dashboard with glowing cards and neon accents. Avoid the following clichés entirely: dark navy backgrounds, purple/cyan gradients, glassmorphism blur cards, oversized donut charts, and generic "smart city" aesthetics.
Instead, the design language should feel like a premium civic operations tool — the kind of software a serious city infrastructure team would actually use. Think editorial data journalism meets industrial control software. Clean, confident, and information-dense without feeling cluttered. The closest visual references are Stripe's dashboard, Linear's interface, and the Financial Times data pages — not a SaaS marketing site.

Color System

Page background: #F7F6F3 (warm off-white, not pure white — feels like quality paper)
Primary surface: #FFFFFF
Secondary surface: #F0EEE9 (warm light gray for sidebar, subpanels)
Accent blue: #1B5FA8 (deep, government-grade blue — not electric or neon)
Accent teal: #0D7A6F (for water/flow indicators specifically)
Status green: #2D7A3A
Status amber: #B45309
Status red: #C0392B
Text primary: #1A1A18 (near black, warm undertone)
Text secondary: #6B6B64 (warm gray)
Text tertiary: #9E9D96
Border color: #E2E0DA (warm, not cold gray)
Font: Inter for UI labels and data. DM Serif Display for the dashboard title and large hero numbers only — this contrast between serif numbers and sans-serif labels is the signature typographic move of this design


Grid & Layout Structure
The desktop layout uses a fixed left sidebar + main content area layout. No top navigation bar — the entire horizontal space is content.

Left sidebar: 220px wide, #F0EEE9 background, full height
Main content: 1220px, #F7F6F3 background
Content inner padding: 32px top, 28px sides
Cards use 20px border-radius, 1px solid #E2E0DA border, white background
No box shadows on cards — the warm background creates depth through contrast alone
Grid system: 12-column inside the main content area, 20px gutters


Left Sidebar
Top of sidebar:

App wordmark: "AquaWatch" in 16px Inter 600, deep blue #1B5FA8
Below it: a thin horizontal rule 1px solid #E2E0DA
Subtitle: "Karachi Water Infrastructure" in 11px uppercase letter-spacing 0.08em, color #9E9D96

Navigation items (vertical list, 44px height each):

Each item has a 20px Tabler icon on the left, label on the right
Active item: #1B5FA8 text + icon, with a 3px left border accent in #1B5FA8 and #E8F0FA background fill
Inactive: #6B6B64 text, no background
Items: Overview (ti-layout-dashboard), Nala Monitor (ti-wave-sine), Water Meters (ti-gauge), Alerts (ti-bell) with a red count badge, Map View (ti-map-2), Reports (ti-file-analytics), Settings (ti-settings)

Bottom of sidebar:

Thin horizontal rule
System status row: green dot + "All systems operational" in 11px
Below: "Last sync: 8s ago" in 11px tertiary color


Main Content — Overview Screen
Page header (no card, just text on the warm background):

Left: "Operations Overview" in 26px DM Serif Display, color #1A1A18
Below title: "Karachi Municipal Water Authority · Live monitoring · 19 March 2026" in 12px tertiary
Right side of header row: Two buttons aligned right

"Export Report" — outlined button, 13px, icon ti-download
"Configure Alerts" — filled button, #1B5FA8 background, 13px, icon ti-bell



Hero Metric Strip (full width, below header, no card wrapper — metrics float on the warm bg):
Four large KPI blocks arranged horizontally, separated by 1px vertical dividers, total width spanning the content area:
KPI 1 — Active Nalas

Large number: "12" in 52px DM Serif Display, #1A1A18
Label below: "Active monitoring points" in 12px secondary
Micro trend: "↑ 2 since last week" in 11px green

KPI 2 — Blockages Today

Large number: "1" in 52px DM Serif Display, #C0392B
Label: "Confirmed blockages"
Micro trend: "Gulshan Nala #4 · 2h ago" in 11px red

KPI 3 — Total Water Consumed

Large number: "4,820 L" in 52px DM Serif Display, teal #0D7A6F
Label: "Building A — this month"
Micro trend: "↑ 12% vs last month" in 11px amber

KPI 4 — System Uptime

Large number: "99.4%" in 52px DM Serif Display, #2D7A3A
Label: "Sensor network uptime"
Micro trend: "14 of 14 sensors online" in 11px green


Main Content Grid (below hero strip)
The content below the KPIs is a two-column layout: left column 60% width, right column 40% width, with 20px gap.

LEFT COLUMN
Card 1 — Nala Network Status Table
Title row inside card: "Nala Monitor" left-aligned in 14px 500 weight. Right side: filter chips "All · Normal · Abnormal · Blocked" as small outlined chips.
Below title: a dense data table. No zebra striping. Row separator is a 0.5px warm border. Columns:
| Nala Name | Zone | Water Level | Status | Trend | Last Updated | Action |

Nala Name: 13px 500 weight, #1A1A18
Zone: 12px secondary (Gulshan, Korangi, Lyari, etc.)
Water Level: a thin inline progress bar (180px wide, 6px tall, border-radius: 3px) with the fill colored green/amber/red based on level. The percentage number appears to the right of the bar in 12px
Status: a small pill badge — "Normal" / "Abnormal" / "Blocked" with the appropriate background tint
Trend: a tiny sparkline (40px wide, 20px tall) showing last 6 readings as a line — rendered as inline SVG
Last Updated: "12s ago" in 12px tertiary
Action: "View →" in 12px blue, no button border — just a text link

Show 8 rows. Below the table: "View all 12 monitoring points →" in 12px blue, right-aligned.
Card 2 — 24-Hour Water Level Chart (below Card 1)
Title: "Network Water Level — Last 24 Hours" left, and a time range selector right: "6H · 24H · 7D · 30D" as small text toggles (active = underlined blue).
Chart area: 100% width of card, 200px tall. Multi-line chart using Chart.js or equivalent. Each Nala is a separate line. Lines are thin (1.5px). Colors: use the status color for each line — critical Nalas in red, stable in teal, abnormal in amber.
X-axis: time labels in 11px tertiary. Y-axis: 0–100% in 11px tertiary.
Two horizontal reference lines: dashed amber line at 50% labeled "Warning threshold" and dashed red line at 75% labeled "Critical threshold" — both labeled inline on the right side of the chart.
Below chart: a legend row showing each Nala name as a small colored dot + label, horizontally scrollable if many.

RIGHT COLUMN
Card 3 — Live Alert Feed
Title: "Live Alerts" left. Right: "Mark all read" in 12px blue text.
Unread count badge next to title: a small #C0392B rounded rectangle with white number inside.
Alert items — vertical list, no outer card per item, just row-style with bottom border:
Each alert row:

Far left: a colored severity dot (8px circle) — red for critical, amber for warning, blue for info
Below dot: a thin vertical line connecting to the next dot (like a timeline)
Right of dot: Alert title in 13px 500, color #1A1A18
Below title: description in 12px secondary
Far right: timestamp in 11px tertiary, and a small unread blue dot if unread

Show 6 alerts. Last item: "Load 14 more alerts →" in 12px blue.
Card 4 — Flat Water Meters (below alerts card)
Title: "Building A — Per Flat Usage" left. Right: "Equal Split / Per Usage" toggle switch.
Below toggle: a small formula note in 11px tertiary: "Rate: PKR 3 / litre · Quota: 500L / flat"
Flat rows — 6 rows, compact:
Each flat row:

Flat label: "Flat 1" in 13px 500
Resident count: "4 residents" in 11px secondary
Usage bar: thin progress bar (full width of column minus padding), 5px tall. Fill color: green if under 50% quota, amber if 50–85%, red if above 85%
Usage number right-aligned: "187 L / 500 L" in 12px
Bill amount right-aligned below: "PKR 561" in 12px, colored green/amber/red based on usage tier

Between the flat rows and the bottom of the card: a total row with a top border — "Building Total: 1,240 L · PKR 3,720" in 13px 500.

Second Screen — Nala Detail View (opened when clicking "View →" on a Nala row)
This screen replaces the main content area. Sidebar stays the same.
Breadcrumb navigation at top: "Overview / Nala Monitor / Gulshan Nala #4" in 12px secondary. Clicking each segment navigates back.
Page header:

Left: "Gulshan Nala #4" in 26px DM Serif Display
Below: "Gulshan · Karachi · ESP32 Controller #04 · HC-SR04 Sensor"
Right: Status badge (large pill) — "BLOCKED" in #C0392B background, white text, 13px uppercase

Three-column metric row:

Current Level: 82% (large, red)
Average Level: 41% (large, teal)
Peak in 24h: 91% at 07:42 PM (large, red)

Main chart — full width card:
Area chart (not line chart) for this screen — the filled area makes the severity more visceral. Fill color transitions: green fill below 50%, amber fill between 50–75%, red fill above 75%. X-axis shows full 24-hour timeline with hour labels. Y-axis 0–100%.
Two-column below chart:
Left: Sensor Information card

Table of sensor metadata: Sensor Model, Controller ID, WiFi Signal, Battery Level, Last Ping, Installation Date
Each row: 12px label left, 13px value right, row borders

Right: Recent Readings card

Scrollable log of last 20 readings
Each row: timestamp left, level % center, status badge right
Rows where status changed should be highlighted with a #FEF3C7 amber background tint

Action bar at bottom of detail screen (sticky footer inside content area, not full browser footer):

Left: "← Back to Nala Monitor"
Right: "Send Alert" (red outlined), "Export Nala Data" (outlined), "Flag for Inspection" (filled blue)


Third Screen — Map View
Full-width content area (no inner cards). The entire main content area becomes an interactive zone map.
Left panel overlay (300px, floats over the left side of the map, white card, shadow):

"Map Filters" title
Toggles: Show Normal, Show Abnormal, Show Blocked (each with colored dot)
Nala list below — clicking a name highlights that node on the map
At bottom: "Satellite view / Schematic view" toggle

Map area: SVG-based schematic map of Karachi divided into 8 named zones (Gulshan, Korangi, Lyari, Clifton, Malir, North Nazimabad, Orangi, Kemari). Each zone is a light polygon fill. Nalas appear as numbered circle nodes on the zone boundaries. Node styling: green/amber/red fill based on status, 18px diameter, white number inside, 14px font. Blocked nodes have a pulsing red ring around them.
Clicking a node: opens a compact popover card next to the node showing: Nala name, current level as a mini bar, status badge, "Open Detail →" button.
Zone labels appear in the center of each zone polygon in 12px uppercase letter-spacing #9E9D96.

Figma-Specific Instructions

Create a local color style library with all colors named exactly as listed above
Create text styles: Display/52, Heading/26, Label/14, Body/13, Small/12, Micro/11
Create components for: KPI Block, Nala Table Row, Alert Row, Flat Meter Row, Status Badge, Filter Chip, Action Button (primary/secondary/danger), Nav Item (active/inactive)
All components use Auto Layout with proper padding constraints
Design all states for interactive components: Default, Hover, Active, Disabled
Use Figma Variables for all color tokens so switching to a future dark mode is one token swap
Prototype connections: Nav sidebar items switch screens. Table "View →" links open Nala Detail. Breadcrumb returns to Overview. Map nodes open popovers