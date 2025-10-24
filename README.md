# Multi-Warehouse Inventory Management System

## Overview
Enhance the existing Multi-Warehouse Inventory Management System built with Next.js and Material-UI (MUI) for GreenSupply Co, a sustainable product distribution company. The current system is functional but needs significant improvements to be production-ready.

## 🎯 Business Context
GreenSupply Co distributes eco-friendly products across multiple warehouse locations throughout North America. They need to efficiently track inventory across warehouses, manage stock movements, monitor inventory values, and prevent stockouts. This system is critical for their daily operations and customer satisfaction.

## 🛠️ Tech Stack
- [Next.js](https://nextjs.org/) - React framework
- [Material-UI (MUI)](https://mui.com/) - UI component library
- [React](https://reactjs.org/) - JavaScript library
- JSON file storage (for this assessment)

## 📋 Current Features (Already Implemented)
The basic system includes:
- ✅ Products management (CRUD operations)
- ✅ Warehouse management (CRUD operations)
- ✅ Stock level tracking per warehouse
- ✅ Basic dashboard with inventory overview
- ✅ Navigation between pages
- ✅ Data persistence using JSON files

**⚠️ Note:** The current UI is intentionally basic. We want to see YOUR design skills and creativity.

---

## 🚀 Your Tasks (Complete ALL 3)

---

## Task 1: Redesign & Enhance the Dashboard

**Objective:** Transform the basic dashboard into a professional, insightful command center for warehouse operations.

### Requirements:

Redesign the dashboard to provide warehouse managers with actionable insights at a glance. Your implementation should include:

- **Modern, professional UI** appropriate for a sustainable/eco-friendly company
- **Key business metrics** (inventory value, stock levels, warehouse counts, etc.)
- **Data visualizations** using a charting library of your choice
- **Enhanced inventory overview** with improved usability
- **Fully responsive design** that works across all device sizes
- **Proper loading states** and error handling

Focus on creating an interface that balances visual appeal with practical functionality for daily warehouse operations.

---

## Task 2: Implement Stock Transfer System

**Objective:** Build a complete stock transfer workflow with proper business logic, validation, and data integrity.

### Requirements:

**A. Stock Transfer System**

Build a complete stock transfer system that allows moving inventory between warehouses. Your implementation should include:

- Data persistence for transfer records (create `data/transfers.json`)
- API endpoints for creating and retrieving transfers
- Proper validation and error handling
- Stock level updates across warehouses
- Transfer history tracking

Design the data structure, API contracts, and business logic as you see fit for a production system.

**B. Transfer Page UI**

Create a `/transfers` page that provides:
- A form to initiate stock transfers between warehouses
- Transfer history view
- Appropriate error handling and user feedback

Design the interface to be intuitive for warehouse managers performing daily operations.

---

## Task 3: Build Low Stock Alert & Reorder System

**Objective:** Create a practical system that helps warehouse managers identify and act on low stock situations.

### Requirements:

Build a low stock alert and reorder recommendation system that helps warehouse managers proactively manage inventory levels.

**Key Functionality:**
- Identify products that need reordering based on current stock levels and reorder points
- Categorize inventory by stock status (critical, low, adequate, overstocked)
- Provide actionable reorder recommendations
- Allow managers to track and update alert status
- Integrate alerts into the main dashboard

**Implementation Details:**
- Create an `/alerts` page for viewing and managing alerts
- Calculate stock across all warehouses
- Persist alert tracking data (create `data/alerts.json`)
- Design appropriate status workflows and user actions

Use your judgment to determine appropriate thresholds, calculations, and user workflows for a production inventory management system.

---

## 📦 Getting Started

### Prerequisites
- Node.js (v16 or higher recommended)
- Modern web browser (Chrome, Firefox, Safari, or Edge)
- Screen recording software for video submission (Loom, OBS, QuickTime, etc.)

### Installation
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

### Project Structure
```
inventory-management-task/
├── data/                  # JSON data files
├── src/
│   └── pages/            # Next.js pages and API routes
└── package.json
```

The existing codebase includes product, warehouse, and stock management features. Explore the code to understand the current implementation before starting your tasks.

---

## 📝 Submission Requirements

### 1. Code Submission
- Push your code to **your own GitHub repository** (fork or new repo)
- Clear commit history showing your progression
- Update `package.json` with any new dependencies
- Application must run with: `npm install && npm run dev`

### 2. Video Walkthrough (5-10 minutes) - REQUIRED ⚠️

Record a video demonstration covering:

**Feature Demo (4-5 minutes)**
- Redesigned dashboard walkthrough (demonstrate responsiveness)
- Stock transfer workflow (show both successful and error scenarios)
- Alert system functionality

**Code Explanation (3-4 minutes)**
- Key technical decisions and approach
- Most challenging aspects and solutions
- Code structure highlights

**Reflection (1-2 minutes)**
- What you're proud of
- Known limitations or trade-offs
- What you'd improve with more time

**Format:** Upload to YouTube (unlisted), Loom, or similar platform. Include link in your README.

### 3. Update This README

Add an implementation summary at the bottom with:
- Ali Fakheri, ~7 hours over three days
- Features completed:
  - (1) Redesigned dashboard with eco-themed UI, metrics (incl.
    low-stock count), Recharts visualizations (bar for warehouse stock, line for
    value trend), responsive Grid/Pagination/filtering, loading Skeletons/errors.
  - (2) Full stock transfer system: /transfers page with form/history table, APIs
    for CRUD/validation/stock sync, status tracking (pending/completed/failed),
    Snackbar feedback.
  - (3) Low-stock alerts: /alerts page for viewing/managing, API
    to gen/categorize (critical/low via % thresholds), reorder/ack actions updating
    stock/status, integrated alert count/badge/link in dashboard/nav.
- Key technical decisions: Stuck with JSON file persistence to match the
  existing CRUD APIs, using fs sync reads/writes for straightforward atomicity
  without overcomplicating. Backend handles validation and data enrichment right
  in the routes (like stock checks pre-transfer) to ensure integrity upfront. On
  the frontend, leaned on useMemo for calc-heavy stuff like totals and overviews
  – keeps re-renders minimal by watching deps only. Went with Recharts for
  dashboard viz since it's super lightweight, handles responsiveness
  out-of-the-box, and plays nice with MUI. Pulled nav and the alert badge into a
  shared Layout component for DRY consistency across pages. For alerts, set
  thresholds as percentages of reorderPoint (e.g., critical under 20%) so it
  scales nicely for different product volumes. After actions like reorder or
  transfer, just refetch the data to sync the UI fresh. Skipped Redux entirely –
  React hooks cover state needs here without the boilerplate.
- Known limitations: No real DB/transactions. Reorder defaults to warehouse 1 (no select). Mock trend
  data (real would aggregate historical transfers). No edit for transfers/alerts
  (focus on create/view/action). Empty transfers.json (test by creating). One
  resolved alert in alerts.json from testing.
- Testing instructions: npm install && npm run dev. (fires up at
  localhost:3000). Quick nav test: Dashboard loads metrics/charts (bar:
  warehouse totals; line: mock trend – hover Tooltip for values), filter table by
  "Utensils" (narrows to 2 rows), paginate to 5/page. /transfers: Form starts
  empty; select Product "Bamboo Spork Set" (ID1), From "Main Distribution Center"
  (ID1, avail 250), To "West Coast Facility" (ID2), qty=10, notes="Urgent" →
  Submit: Success snack, history row appears ("Bamboo... → Main → West", green
  "completed" chip, date). Edge: Qty=300 (>250 avail) → Error snack
  "Insufficient... Available: 250". Same from/to → "Cannot transfer to same...".
  Delete row → Confirm dialog, gone + success snack. History empty on fresh
  start. /alerts.
  To produce low-stock:
  Pause dev server, edit `data/stock.json` – e.g., line 1 (Product1
  WH1, id=1): Change qty 10→5; line 2 (Product1 WH2, id=2): Change
  qty 154→90 (new total=95 <100 rp); save. Restart dev or refresh
  /alerts → Auto-gens row ("ECO-UTN-001", "low" orange chip, rec
  qty=5, "new" warning chip). Ack → "Acknowledged" info chip +
  success snack. Reorder → Adds 5 to WH1 stock (check json),
  "resolved" green chip + "Reordered 5 units & resolved" snack.
  Back to dashboard: Alert count/badge=1 in nav, "View Alerts"
  button appears (click → /alerts). Fix stock back >rp → Refresh
  /alerts: Auto-resolves (disappears). Errors: Network fail
  (unplug) → Snack "Failed to load...". All CRUD (add/edit/del products/warehouses/stock)
  persists to json – verify files update.
- Video walkthrough link
- recharts@^3.3.0 (for dashboard charts – lightweight D3 wrapper,
auto-responsive; reasoning: smaller than Chart.js, easy MUI integration)

---

## ⏰ Timeline

**Deadline:** 3 days (72 hours) from receiving this assignment

Submit:
1. GitHub repository link
2. Video walkthrough link
3. Updated README with implementation notes

**Estimated effort:** 15-18 hours total

**Note:** This timeline reflects real-world project constraints. Manage your time effectively and prioritize core functionality over bonus features.

---

## 🏆 Optional Enhancements

If you have extra time, consider adding:
- Live deployment (Vercel/Netlify)
- Dark mode
- Export functionality (CSV/PDF)
- Keyboard shortcuts
- Advanced filtering
- Accessibility features
- Unit tests
- TypeScript
- Additional features you think add value

**Important:** Complete all 3 core tasks before attempting bonuses. Quality of required features matters more than quantity of extras.

---

## 🤔 Frequently Asked Questions

**Q: Can I use additional libraries?**
A: Yes! Add them to package.json and document your reasoning.

**Q: What if I encounter technical blockers?**
A: Document the issue, explain what you tried, and move forward with the next task. Include this in your video explanation.

**Q: Can I modify the existing data structure?**
A: You can add fields, but don't break the existing structure that other features depend on.

**Q: What if I can't complete everything?**
A: Submit what you have with clear documentation. Quality over quantity.

**Q: How will my submission be used?**
A: This is solely for technical assessment. Your code will not be used commercially.

---

## 🚀 Final Notes

This assessment is designed to simulate real-world development scenarios. We're looking for:
- Clean, maintainable code
- Thoughtful problem-solving
- Professional UI/UX
- Proper error handling
- Good communication skills (via your video)

Do your best work, document your decisions, and show us how you approach building production applications.

Good luck! 💪

---

**Setup issues?** Verify Node.js is installed and you're using a modern browser. If problems persist, document them in your submission.
