# Intelligent Context Data 360 - Pages Overview

## Quick Navigation Guide

### 1. Dashboard (`/src/app/page.tsx`)
**Route:** `/`
**Purpose:** Overview of pipelines, indexes, and document processing status

**Key Components:**
- 3 stat cards with colored left borders (blue, purple, emerald)
- Recent Configurations table (5 rows)
- Quick Actions row (3 buttons)
- Mock data embedded

**Styling:** Card-based, professional enterprise look

---

### 2. Pipeline List (`/src/app/pipeline/page.tsx`)
**Route:** `/pipeline`
**Purpose:** View all pipelines in a grid layout

**Key Components:**
- 4 pipeline cards in responsive grid
- Status indicators with icons
- Document count display
- Click to navigate to builder
- "+ New Pipeline" button

**Interactivity:** Click cards to navigate to `/pipeline/[id]`

---

### 3. Pipeline Builder (`/src/app/pipeline/[id]/page.tsx`)
**Route:** `/pipeline/[id]`
**Purpose:** Configure data processing pipelines through 9 steps

**THE MOST COMPLEX PAGE - 850 lines**

**Layout:**
- Left: Step indicator sidebar (9 steps)
- Center: Step content panel
- Right: Dynamic preview panel

**9 Steps:**
1. **Upload** - Drag/drop file zone, file list
2. **Pre-Process** - OCR, transcription, noise elimination checkboxes
3. **Parse** - Strategy selection (5 options), advanced toggles
4. **Chunk** - Chunking strategy, size sliders, distribution histogram
5. **Embed** - Model selection, dimensions, indexing strategy, similarity metric
6. **Post-Process** - Metadata options, enrichment toggles
7. **Persona** - Persona selection (Sales Rep, Support Agent, Engineer)
8. **Test** - Link to Agent Tester page
9. **Publish** - Final configuration review and publishing

**State Management:**
- Full Zustand integration via `usePipelineStore()`
- Persists config across step navigation
- Type-safe state updates

**Preview Panel Features:**
- Document preview (Steps 1-3)
- Chunk list preview (Step 4)
- Embedding visualization (Step 5)
- Metadata/persona preview (Steps 6-7)
- Config summary (Step 9)

**Navigation:** Back/Next buttons with proper boundaries

---

### 4. Pipeline Test (`/src/app/pipeline/[id]/test/page.tsx`)
**Route:** `/pipeline/[id]/test`
**Purpose:** Test agent with queries and debug retrieval

**Layout:** Split 2:1 (left:right)

**Left Panel - Chat Interface:**
- Message bubbles (user = blue, assistant = white)
- 4 mock conversation messages
- Input field with send button
- Test cases section (4 cases with pass/fail)

**Right Panel - Retrieval Debug:**
- Chunks retrieved count
- Average relevance score
- Query latency (245ms)
- 3 mock retrieved chunks with:
  - Content preview
  - Relevance score with bar
  - Source file name
  - Token count
  - Rank indicator

**Interactivity:**
- Send messages (simulates 1s delay)
- Click test cases to populate query
- Visual distinction between user/agent

---

### 5. Search Index Manager (`/src/app/indexes/page.tsx`)
**Route:** `/indexes`
**Purpose:** Manage and monitor search indexes

**Components:**

**Quick Query Section:**
- Search input field
- Search button
- Results display (3 results with relevance)

**Indexes Table:**
- 4 mock indexes
- Columns: Name, Type, Chunks, Status (with colored dot), Updated
- Expandable rows (click arrow)

**Expanded Row Details (4 tabs):**
1. **Configuration** - Type, chunks, embedding model
2. **Health** - CPU, memory, P95 latency, uptime
3. **Query Tester** - Quick query input and button
4. **Linked Streams** - Associated data streams

**Status Indicators:**
- Colored dots (green = healthy, yellow = warning, red = error)
- Styled badges

---

### 6. Data Explorer (`/src/app/explorer/page.tsx`)
**Route:** `/explorer`
**Purpose:** Explore data model and execute queries

**Layout:** Left sidebar (1/4) + Main content (3/4)

**Left Sidebar - Entity Tree:**
- Collapsible entity categories:
  - DMOs (Individual, Account, Opportunity)
  - DLOs (Events, Transactions)
  - Calculated Insights (3 insights)
  - Segments (2 segments)
  - Profiles (Individual, Account)
  - Data Graphs (Relationship Graph)
- Tree navigation with expand/collapse
- Click to select entity

**Right Content - 4 Tabs:**

1. **Schema Tab**
   - Field list for selected entity
   - Field name and dataType
   - Type badge (field/measure)

2. **Query Tab**
   - SQL editor textarea
   - Run Query button
   - Results table (3 mock rows)
   - Column headers from mock data

3. **Profile Tab**
   - Profile information display
   - Sample profile fields

4. **Graph Tab**
   - D3.js/Cytoscape.js visualization placeholder
   - Relationship graph visualization area

**Interactivity:**
- Tree expand/collapse
- Tab switching
- Entity selection

---

### 7. Knowledge Extraction (`/src/app/knowledge/page.tsx`)
**Route:** `/knowledge`
**Purpose:** Extract and manage entities and relationships

**Layout:** Left sidebar + Center content + Detail panel

**Left Sidebar - Filters:**
- Entity type checkboxes (Person, Organization, Product, Location, Concept)
  - Shows count per type
  - Visual feedback on selection
- Relationship type checkboxes (5 relationships)
  - Works At, Located In, Founded By, Owns, Competes With

**Center Content:**

1. **Entity Summary Cards** (5 cards)
   - Icon, type name, count, confidence bar
   - Hover effect

2. **Extracted Entities Table**
   - Columns: Entity name, Type, Confidence score, Frequency, Action
   - 3 mock entities
   - "View" button triggers detail panel

**Entity Detail Panel (bottom):**
- Entity name with type
- Confidence score with progress bar
- Frequency count
- Relationships list with GitBranch icons

**Knowledge Graph Placeholder:**
- Visualization area for D3.js or Cytoscape.js

---

### 8. Standalone Agent Tester (`/src/app/test/page.tsx`)
**Route:** `/test`
**Purpose:** Independent agent testing interface

**Identical to Pipeline Test** but:
- Standalone implementation with own mock data
- More test cases (5 instead of 4)
- Enhanced visual styling:
  - Gradient headers (blue to purple)
  - Better spacing
  - User/agent avatars
  - Improved typography
- Connection status indicator
- Metrics display (chunks, relevance, latency)

---

## Component Reusability

### Layout Component (`/src/components/layout/Layout.tsx`)
Used by ALL pages. Features:
- Responsive sidebar (collapsible)
- Top navigation bar
- Connection status indicator
- User profile section
- Navigation to all pages
- Mobile hamburger menu

### Zustand Store (`/src/lib/stores/pipelineStore.ts`)
Pipeline Builder exclusive. Provides:
- Complete pipeline configuration state
- 9 step configurations
- Persona management
- File upload tracking
- Type-safe mutations

---

## Navigation Map

```
Dashboard (/)
├── Pipelines (/pipeline)
│   └── [id] (/pipeline/[id])
│       └── Test (/pipeline/[id]/test)
├── Indexes (/indexes)
│   └── [id] (/indexes/[id]) - expandable in table
├── Explorer (/explorer)
├── Knowledge (/knowledge)
└── Agent Tester (/test)
```

---

## Styling Highlights

**Color Palette:**
- Primary: Blue-600 (#2563EB)
- Secondary: Slate (50-900)
- Accents: Purple, emerald, green, yellow, red

**Typography:**
- Headings: font-bold, text-3xl/2xl/lg
- Labels: font-semibold, text-sm
- Body: text-slate-900/600, text-sm

**Components:**
- Cards: bg-white, rounded-lg, shadow-sm, border
- Buttons: px-4 py-2, rounded-lg, hover states
- Inputs: border, rounded-lg, focus:ring-2 focus:ring-blue-600
- Tables: striped with hover states
- Badges: px-3 py-1, rounded-full, color-coded

**Layout:**
- Grid layouts (grid-cols-1/2/3/4)
- Responsive gaps (gap-4/6)
- Flex for alignment
- Max-width wrapper (max-w-7xl)

---

## Mock Data Summary

**Total Mock Entities:**
- 5 dashboard configs
- 4 pipelines
- 4 search indexes
- 6 data model objects
- 5 entity types
- 4 test cases per tester page
- 3 mock query results
- Multiple personas and relationships

**Data Features:**
- Realistic domain names
- Confidence scores
- Timestamps
- Status indicators
- Frequency metrics

---

## Performance Considerations

**Optimization Opportunities:**
1. Memoize components in Pipeline Builder (9 steps)
2. Virtual scrolling for large entity lists
3. Query caching in Data Explorer
4. Debounce search inputs
5. Lazy load chart visualizations

**Current State:**
- All components are functional React components
- No unnecessary renders (hooks properly used)
- Mock data is hardcoded (replace with API)
- No external API calls yet

---

## Browser Compatibility

All pages use:
- Modern CSS Grid/Flexbox
- Standard HTML5 form elements
- ES2020+ JavaScript features
- React 18+ hooks

**Minimum Requirements:**
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+

---

## Development Notes

**For API Integration:**
1. Replace mock data arrays with API calls
2. Use `useEffect` for data fetching
3. Add loading/error states
4. Implement proper error boundaries
5. Add user feedback (toasts, notifications)

**For Production:**
1. Add form validation
2. Implement file upload handling
3. Add authentication checks
4. Implement proper logging
5. Add analytics tracking
6. Optimize bundle size
7. Add service worker for offline support
