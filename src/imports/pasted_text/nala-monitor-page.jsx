Here's the detailed prompt for the four additional pages:

---

**AquaWatch — Nala Monitor, Water Meters, Alerts & Reports Pages**

Build four additional screens for the AquaWatch dashboard following the exact same design system as the Overview screen (same sidebar, same color tokens, same typography rules — DM Serif Display for hero numbers, Inter for everything else, #F7F6F3 warm background, white cards with 1px #E2E0DA border, 20px border-radius, no shadows).

All data must be live-simulated: use `setInterval` to update sensor readings every 5–8 seconds, randomizing water levels within realistic bounds, cycling alert timestamps, and recalculating billing totals in real time. Nothing is static.

---

**SCREEN 2 — NALA MONITOR**

Active nav item: "Nala Monitor"

Page header (same pattern as Overview):
- Left: "Nala Monitor" in 26px DM Serif Display
- Below: "12 active monitoring points · Karachi Municipal Water Authority · Live" in 12px tertiary — the word "Live" has a pulsing green dot before it
- Right: "Export CSV" outlined button + "Add Monitoring Point" filled blue button

Full-width filter bar below header (not inside a card — floats on warm bg):
- Left: Search input (180px wide) with ti-search icon inside, placeholder "Search nala or zone…"
- Right: Filter chips — "All (12) · Normal (8) · Abnormal (3) · Blocked (1)" — clicking filters the table rows in real time. Active chip has #1B5FA8 text and a subtle #E8F0FA fill.

Main card — Full-width Nala table:
- Same column structure as Overview but expanded with more columns: Nala Name | Zone | Controller ID | Current Level | 24h Peak | Status | Flow Rate | Trend | Last Updated | Actions
- Current Level: inline progress bar (200px wide, 6px tall) with live-updating percentage. Bar fill animates smoothly when value changes (CSS transition 0.6s ease).
- 24h Peak: shows the highest reading in last 24 hours in 12px, colored red if above 75%
- Flow Rate: shows "↑ High / → Normal / ↓ Low" with directional arrow colored accordingly
- Trend sparkline: 60px wide, 24px tall inline SVG line chart showing last 10 readings. Updates every 8 seconds by appending a new point and dropping the oldest.
- Actions column: "View →" text link in blue + a small ti-bell icon button that toggles alert subscription for that nala
- All 12 nalas shown with real zone names: Gulshan, Korangi, Lyari, Clifton, Malir, North Nazimabad, Orangi, Kemari — distributed across zones with 2 nalas sharing some zones
- Rows with "Blocked" status have a very subtle #FEF2F2 row background tint (not zebra striping — only status-driven)
- Clicking any row opens the Nala Detail screen (same as specified in original prompt)

Below the table — a second full-width card: "Zone Summary Heatmap"
- Title: "Zone-Level Status Summary" left, "Updated 4s ago" in 11px tertiary right
- 8 zone tiles arranged in a 4×2 grid. Each tile: zone name in 13px 500, count of nalas in that zone in 11px secondary, a horizontal stack bar showing proportion of Normal/Abnormal/Blocked nalas using green/amber/red fills, and the worst-status badge for that zone
- Tiles update when underlying nala data updates

---

**SCREEN 3 — WATER METERS**

Active nav item: "Water Meters"

Page header:
- Left: "Water Meters" in 26px DM Serif Display
- Below: "Building A · 6 flats · PKR 3 / litre · Billing cycle: 1–31 March 2026" in 12px tertiary
- Right: "Download Bill" outlined + "Adjust Rates" filled blue

Hero metric strip (same floating KPI style as Overview, 4 blocks):
- KPI 1: Total Consumed this month — live-updating litre count in 52px DM Serif teal
- KPI 2: Total Billed — PKR amount in 52px DM Serif #1A1A18
- KPI 3: Highest Usage Flat — "Flat 3 · 612 L" in 52px DM Serif amber
- KPI 4: Quota Compliance — "4 of 6 flats within quota" in 52px DM Serif green

Two-column layout below KPIs (60/40 split):

LEFT — Full flat-by-flat usage card:
- Header row inside card: "Per Flat Breakdown" left, toggle switch "Equal Split / Per Usage" right. Below toggle: formula note "Rate: PKR 3 / litre · Monthly Quota: 500L per flat"
- Each flat row (expanded from Overview version):
  - Flat number + unit label: "Flat 1 — Unit 101" in 13px 500
  - Resident count + owner name: "4 residents · M. Tariq" in 11px secondary
  - Full-width usage progress bar (5px tall), color-coded green/amber/red — value updates live every 6 seconds with small random increments (simulating real water use during the day)
  - Right-aligned: current usage / quota in 12px, and below it the bill amount in 12px colored by tier
  - Daily average: "Avg: 18.2 L/day" in 11px tertiary, right-aligned
  - Far right: a tiny 5-day bar sparklet (5 bars, 4px wide each, 16px tall) showing daily consumption for the past 5 days
- Building total row at bottom with top border: "Building Total: [live number] L · PKR [live amount]" in 13px 500

RIGHT — Stacked cards:

Card A — "Daily Usage Chart — Last 7 Days"
- Grouped bar chart (Chart.js), one group per day, one bar per flat
- Colors match flat's current status tier (green/amber/red)
- X-axis: day labels (Mon–Sun). Y-axis: litres
- Chart height: 200px
- Tooltip on hover shows flat-by-flat breakdown for that day

Card B — "Billing Summary" below Chart card
- A clean table: Flat | Usage | Rate | Amount | Status
- Status column: "Paid / Pending / Overdue" pill badges
- "Paid" rows in normal color; "Overdue" rows have #FEF2F2 row tint
- Bottom: total row + "Generate Invoice" blue text link right-aligned

---

**SCREEN 4 — ALERTS**

Active nav item: "Alerts" (red badge with count updates live)

Page header:
- Left: "Alerts" in 26px DM Serif Display
- Below: "[N] unread · [M] total this week · Auto-refresh on" in 12px tertiary
- Right: "Mark All Read" outlined + "Alert Rules" filled blue

Full-width filter bar (floating on warm bg):
- Left: tabs styled as text toggles — "All · Critical · Warning · Info · Resolved" — active tab underlined in blue. Counts in parentheses update live.
- Right: Date range selector (shows "Last 7 days") + "Filter by Zone" dropdown

Main two-column layout (65/35):

LEFT — Alert timeline card (full height):
- Title: "Alert Feed" left, "20 shown of [total]" in 11px tertiary right
- Each alert item uses the vertical timeline dot+line layout from Overview, but expanded:
  - Severity dot (10px) + connecting vertical line
  - Alert title in 13px 600
  - Nala name + Zone as a clickable link in 12px blue
  - Description in 12px secondary (2 lines max, truncated)
  - Action taken (if resolved): "Resolved by: Field Team 2 · 14:32" in 11px green
  - Timestamp right-aligned in 11px tertiary
  - Unread indicator: blue 6px dot far right if unread
  - Clicking an alert expands it inline (accordion style) showing: full description, sensor readings at time of alert, map coordinates, recommended action, and a "Mark Resolved" button
- New alerts animate in from the top every 15–20 seconds (slide-down + fade transition). A "3 new alerts since you opened this page — Reload feed" banner appears in blue at the top when new alerts arrive.
- "Load more →" text link at bottom

RIGHT — stacked cards:

Card A — "Alert Distribution" (top)
- Not a donut chart — instead, a horizontal bar breakdown:
  - Critical: [N] — a full-width bar in red with proportional fill
  - Warning: [N] — amber bar
  - Info: [N] — blue bar
  - Resolved: [N] — green bar
- Each bar has the count label right-aligned and a percentage in 11px tertiary

Card B — "Active Alert Rules" (below)
- List of configured rules, each row:
  - Rule name: "Level > 75% for 10min" in 13px 500
  - Applies to: "All Nalas / Gulshan Zone" in 12px secondary
  - Action: "SMS + Dashboard alert" in 12px
  - Toggle switch on the right to enable/disable — toggling changes state with visual feedback
- "Add Rule +" blue text link at bottom

Card C — "Alert Response Stats" (bottom)
- Three small metric tiles in a row inside this card:
  - Avg Response Time: "18 min" in 28px DM Serif
  - Resolved Today: "3 of 5" in 28px DM Serif green
  - Pending: "2" in 28px DM Serif amber

---

**SCREEN 5 — REPORTS**

Active nav item: "Reports"

Page header:
- Left: "Reports" in 26px DM Serif Display
- Below: "Karachi Municipal Water Authority · Data export & scheduled reporting" in 12px tertiary
- Right: "Schedule Report" outlined + "Generate Now" filled blue

Two-column layout (60/40):

LEFT — "Generated Reports" card:
- A table of past reports:
  Columns: Report Name | Type | Period | Generated | Size | Download
  - Report Name: "March 2026 — Full Network Summary" in 13px 500
  - Type pill badge: "Monthly / Weekly / Custom / Alert Summary"
  - Period: "1 Mar – 31 Mar 2026" in 12px secondary
  - Generated: "2h ago" in 12px tertiary
  - Size: "2.4 MB" in 12px tertiary
  - Download: ti-download icon button in blue + ti-eye icon for preview
- 10 rows shown. Rows cycle in new entries every 30 seconds (simulating a scheduled report completing)
- Below table: pagination — "1–10 of 34 reports" with prev/next

Below that — "Custom Report Builder" card:
- Title: "Build a Custom Report" in 14px 500
- Form fields (not HTML form tag — all div-based with styled inputs):
  - "Report Name" text input
  - "Date Range" — two date inputs (From / To) side by side
  - "Include Sections" — multi-select checkboxes styled as toggleable chips: Nala Levels / Alert History / Water Usage / Billing Summary / Sensor Diagnostics
  - "Format" — radio-style chip group: PDF / CSV / XLSX
  - "Zones" — multi-select dropdown: All / Gulshan / Korangi / etc.
- "Generate Report" filled blue button — clicking shows a progress bar animation inside the button, then after 2.5 seconds adds a new row to the reports table above with a slide-in animation

RIGHT — stacked cards:

Card A — "Scheduled Reports" (top)
- List of active schedules:
  - Each row: frequency badge (Daily/Weekly/Monthly) + report name + "Next run: Tomorrow 06:00" + edit pencil icon + delete icon
  - Toggle per row to pause schedule
- "Add Schedule +" link at bottom

Card B — "Report Metrics" (middle) — live-updating:
- Three small KPIs in a row:
  - Reports this month: number in 28px DM Serif
  - Avg generation time: "1.2s" in 28px DM Serif teal
  - Most downloaded: "March Summary" in 13px 500 with download count

Card C — "Quick Exports" (bottom):
- 4 preset export buttons in a 2×2 grid — each a card-like button with an icon:
  - "Today's Alert Log" — ti-bell
  - "This Month's Usage" — ti-droplet
  - "All Nala Readings (7D)" — ti-wave-sine
  - "Billing Summary (Current Cycle)" — ti-receipt
- Each button: 13px label, icon above, outlined style with hover fill in #E8F0FA

---

**Global live-data simulation rules across all screens:**
- Use a central `dataStore` object initialized on page load with realistic seed values for all 12 nalas, 6 flats, and alert history
- Every 5 seconds: update 2–3 random nala water levels by ±1–4%, staying within zone (blocked nala stays 78–92%, normal nalas stay 20–55%)
- Every 6 seconds: increment flat water usage by 0.2–1.8L per flat (simulating household use pattern — Flat 3 increments faster, simulating a leak)
- Every 15–20 seconds: generate a new alert — cycle through warning types realistically (high level warning, sensor ping missed, flow rate spike)
- Every 8 seconds: update sparkline trend data by appending new point
- Every second: update "Last sync: Xs ago" counter in sidebar, resetting to "1s ago" when a data refresh fires
- All number updates use a brief CSS highlight flash (#FEF3C7 background for 400ms) on the changed element to draw attention to the change without being distracting