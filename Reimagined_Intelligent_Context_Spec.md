# Reimagined Intelligent Context for Data 360
## Prototype-Ready Specification — Next.js + Node.js Application

**Version:** 2.0
**Date:** March 30, 2026
**Status:** Prototype-Ready Spec

---

## 1. Executive Summary

This document specifies a reimagined, rich-UX **Next.js application backed by a dedicated Node.js server** that replicates and enhances the Intelligent Context feature from Salesforce Data 360. The architecture uses a Node.js backend as the sole connection point to Salesforce — the browser never communicates with Salesforce directly. This server-side proxy approach eliminates CORS issues, keeps OAuth credentials and tokens off the client, enables server-side document processing (chunking previews, embedding generation), and allows response caching and rate-limit management at the backend layer.

The app provides a unified workspace for both technical admins and business users to configure unstructured data processing pipelines, test RAG retrieval quality via an embedded agent chat, visually inspect chunking and embeddings, and publish search index configurations — all powered by the Data 360 metadata and query APIs proxied through the Node.js backend.

The existing Salesforce Intelligent Context feature is a low-code workspace that lets users upload sample documents, configure parsing/chunking/embedding strategies (with AI-suggested "Smart Defaults"), test the pipeline interactively with an agent chat, inspect individual chunks with source attribution, and publish configurations to live search indexes. Our reimagined app delivers full feature parity while introducing richer visualization, real-time collaboration, and a more intuitive developer experience.

---

## 2. Feature Decomposition — What Intelligent Context Does Today

### 2.1 Core Feature Map

| # | Feature Area | What It Does | Salesforce UI Element |
|---|---|---|---|
| 1 | **Document Upload & Ingestion** | Upload sample files (PDF, DOCX, audio, images) for testing pipeline configuration | File upload panel with drag-and-drop |
| 2 | **AI Smart Defaults** | Auto-generates initial chunking, parsing, and embedding configuration using AI | One-click "Smart Defaults" button |
| 3 | **Parsing Strategy Configuration** | Select how documents are parsed (OCR for images/scanned PDFs, text extraction, HTML parsing) | Dropdown/radio configuration panel |
| 4 | **Chunking Strategy Configuration** | Choose chunking approach: semantic passage extraction, window-based extraction, fixed-size, or custom | Strategy selector with parameter controls |
| 5 | **Embedding / Vectorization Configuration** | Select embedding model, vector dimensions, and indexing strategy | Model selector + parameter panel |
| 6 | **Metadata Extraction** | Configure automatic metadata extraction (titles, dates, entities, categories) | Toggle/config for extraction fields |
| 7 | **Summarization** | Auto-generate summaries of chunks or documents | Toggle + summary length config |
| 8 | **Chunk Preview & Inspection** | Visually preview how documents get split into chunks, click into any chunk to see source text | Split-pane: document on left, chunks on right |
| 9 | **Agent Chat Testing** | Ask questions in an embedded chat to test if the RAG pipeline retrieves correct information | Chat window with citation highlights |
| 10 | **Source Attribution** | Click on agent answers to see which chunks were used, with highlighted source text | Clickable citations → chunk detail view |
| 11 | **Search Index Publishing** | Publish finalized configuration to a live Search Index linked to a data stream | Publish wizard with target selection |
| 12 | **Knowledge Extraction** | Extract structured knowledge (entities, relationships) from unstructured content | Config panel for entity types |
| 13 | **Conversation Memory** | Short and long-term memory creation from conversation data | Memory config with retention settings |
| 14 | **Intelligent Document Processing** | Specialized processing for invoices, resumes, lab reports, purchase orders | Document type classifier + field mapper |
| 15 | **Persona-Specific Context** | Same content configurable so different agents interpret it from different business perspectives (Sales vs. Engineering vs. Support) | Persona selector + context lens config |
| 16 | **Code Extension / Custom Stages** | Plug in custom processing logic at any pipeline stage via Data 360 Code Extension | Code editor + stage hook config |
| 17 | **Pre/Post-Processing Hooks** | Pre-processing: noise elimination, language normalization, image understanding (OCR + captioning). Post-processing: metadata enrichment, semantic grouping, Raptor chunking | Toggle + config per hook |

### 2.2 Pipeline Stages (Metadata-Driven, Extensible)

Every stage in the pipeline is **entirely metadata-driven**, enabling seamless configuration and extension without code changes. The pipeline also supports **Data 360 Code Extension**, allowing custom logic to be plugged in at any stage.

```
┌────────────┐   ┌─────────────┐   ┌──────────┐   ┌──────────┐   ┌───────────┐   ┌──────────┐   ┌──────────┐
│   Ingest   │──▶│ Pre-Process │──▶│  Parse   │──▶│  Chunk   │──▶│  Embed /  │──▶│  Post-   │──▶│  Index   │
│   (Upload) │   │             │   │  (OCR /  │   │  (Split) │   │ Vectorize │   │ Process  │   │ (Search  │
│            │   │             │   │  Extract)│   │          │   │           │   │          │   │  Index)  │
└────────────┘   └─────────────┘   └──────────┘   └──────────┘   └───────────┘   └──────────┘   └──────────┘
      │                │                │               │               │               │              │
      ▼                ▼                ▼               ▼               ▼               ▼              ▼
 File upload      • Noise          Text/HTML       Semantic /      Embedding      • Metadata      Keyword /
 Drag & drop        elimination    extraction     Window-based     model select    enrichment    Vector /
 Sample docs      • Language       OCR pipeline    Fixed-size       Dimension cfg • Semantic      Hybrid index
 PDF/DOCX/          normalization  Multi-modal     Raptor           Batch GPU       grouping
 Audio/Image      • Image          (GPU-accel)    Token limit                     • Raptor
                    understanding                  Custom regex                     chunking
                    (OCR+caption)
                                           ↕                ↕               ↕
                                    ┌──────────────────────────────────────────┐
                                    │  Code Extension Hooks (custom logic)    │
                                    │  Plug in at ANY stage via metadata      │
                                    └──────────────────────────────────────────┘
```

Each stage has: configuration options, a preview/test mode, validation, and an optional Code Extension hook.

### 2.3 Persona-Specific Context

A key differentiator of Intelligent Context is the ability to configure the **same content** to be interpreted from multiple business perspectives. This means a single knowledge base (e.g., product documentation) can surface different chunks, summaries, and metadata depending on the consuming persona:

| Persona | Context Lens | What Gets Surfaced |
|---|---|---|
| Sales Rep | Revenue & objection handling | Pricing, competitive comparisons, success stories |
| Support Agent | Troubleshooting & resolution | Step-by-step guides, error codes, escalation paths |
| Engineer | Technical depth | Architecture diagrams, API references, config parameters |
| Compliance | Risk & regulatory | Policy clauses, audit requirements, legal language |

This is configured at the **Search Index level** — each persona gets a search index with tailored chunking, metadata extraction, and relevance weighting.

---

## 3. Application Architecture

### 3.1 Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend Framework** | Next.js 15 (App Router) + TypeScript | Server components for data-heavy pages, API routes for backend proxy, file-based routing |
| **Backend Runtime** | Node.js 20 LTS + Express (or Next.js API routes) | Sole connection point to Salesforce — handles OAuth, token refresh, rate limiting, caching |
| **State Management** | Zustand + TanStack React Query | Zustand for client UI state, React Query for server cache with automatic revalidation |
| **UI Components** | shadcn/ui + Tailwind CSS v4 | Accessible, customizable, professional enterprise look |
| **Visualization** | D3.js + Recharts | Chunk visualization, embedding scatter plots, knowledge graphs |
| **Chat UI** | Custom + react-markdown + Server-Sent Events | Agent testing with streaming responses from backend |
| **File Handling** | react-dropzone + multer (backend) | Client preview + server-side upload processing and temp storage |
| **Salesforce SDK** | jsforce + custom REST wrapper | Server-side only — OAuth2 JWT bearer flow, token lifecycle, connection pooling |
| **Database (optional)** | SQLite / PostgreSQL | Pipeline config persistence, test case storage, user sessions |
| **Real-time** | Socket.IO or Server-Sent Events | Live pipeline processing status, agent chat streaming |
| **Testing** | Vitest + Playwright + MSW | Unit, E2E, and API mocking |

### 3.2 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     BROWSER (Next.js Client)                        │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ Dashboard │  │ Pipeline │  │  Agent   │  │  Search Index    │   │
│  │  (RSC)    │  │ Builder  │  │  Tester  │  │  Manager (RSC)   │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────┬─────────┘   │
│       │              │              │                  │             │
│  ┌────┴──────────────┴──────────────┴──────────────────┴────────┐   │
│  │              Client State & Data Fetching Layer               │   │
│  │     Zustand (UI) + React Query → calls /api/* routes         │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                              │  fetch('/api/cdp/...')                │
│        ❌ No direct          │  SSE for streaming chat              │
│        Salesforce calls      │  WebSocket for live status           │
│                              │                                      │
└──────────────────────────────┼──────────────────────────────────────┘
                               │ HTTP (localhost or same-origin)
═══════════════════════════════╪══════════════════════════════════════
                               │
┌──────────────────────────────┼──────────────────────────────────────┐
│                     NODE.JS BACKEND SERVER                          │
│                                                                     │
│  ┌──────────────────────────┴───────────────────────────────────┐   │
│  │              Next.js API Routes (/app/api/*)                  │   │
│  │         OR standalone Express server (/server/*)              │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                              │                                      │
│  ┌──────────────────────────┴───────────────────────────────────┐   │
│  │                  Middleware Layer                              │   │
│  │  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌──────────────┐   │   │
│  │  │   Auth   │ │   Rate    │ │  Cache   │ │   Request    │   │   │
│  │  │ (OAuth2  │ │  Limiter  │ │ (Redis / │ │   Logger     │   │   │
│  │  │  + JWT)  │ │           │ │  memory) │ │              │   │   │
│  │  └──────────┘ └───────────┘ └──────────┘ └──────────────┘   │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                              │                                      │
│  ┌──────────────────────────┴───────────────────────────────────┐   │
│  │              Salesforce Service Layer (server-only)            │   │
│  │                                                               │   │
│  │  ┌─────────────────────────────────────────────────────────┐  │   │
│  │  │  SalesforceClient (jsforce)                             │  │   │
│  │  │  • OAuth2 JWT bearer flow — no browser redirects        │  │   │
│  │  │  • Automatic token refresh with retry                   │  │   │
│  │  │  • Connection pooling (multi-tenant ready)              │  │   │
│  │  │  • Credentials stored in env vars / vault               │  │   │
│  │  └───────────────────────┬─────────────────────────────────┘  │   │
│  │                          │                                     │   │
│  │  ┌───────────────────────┴─────────────────────────────────┐  │   │
│  │  │  CDP API Modules (typed service classes)                │  │   │
│  │  │  metadata.service.ts    │  query.service.ts             │  │   │
│  │  │  dmo.service.ts         │  profile.service.ts           │  │   │
│  │  │  datastream.service.ts  │  connection.service.ts        │  │   │
│  │  │  ci.service.ts          │  segment.service.ts           │  │   │
│  │  │  ir.service.ts          │  activation.service.ts        │  │   │
│  │  │  sdm.service.ts         │  transform.service.ts         │  │   │
│  │  │  datagraph.service.ts   │  datakit.service.ts           │  │   │
│  │  │  dataspace.service.ts   │  event.service.ts             │  │   │
│  │  └───────────────────────┬─────────────────────────────────┘  │   │
│  └──────────────────────────┼────────────────────────────────────┘   │
│                              │                                      │
│  ┌──────────────────────────┴───────────────────────────────────┐   │
│  │              Processing Layer (server-side compute)            │   │
│  │  • Document parsing (pdf-parse, mammoth, sharp for OCR)       │   │
│  │  • Chunking engine (server-side, no client compute)           │   │
│  │  • Smart Defaults AI analysis                                 │   │
│  │  • Embedding generation orchestration                         │   │
│  │  • File temp storage (multer + /tmp or S3)                    │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                              │                                      │
└──────────────────────────────┼──────────────────────────────────────┘
                               │ HTTPS (outbound only)
                               │
              ┌────────────────┼────────────────┐
              │    Salesforce Data 360 APIs     │
              │                                 │
              │  • Metadata API                 │
              │  • Query API (SQL v3)           │
              │  • Profile API                  │
              │  • DMO CRUD API                 │
              │  • Data Stream API              │
              │  • Calculated Insights API      │
              │  • Segment API                  │
              │  • Identity Resolution API      │
              │  • Activation API               │
              │  • Semantic Data Model API      │
              │  • Data Graph API               │
              │  • Connection / Connector API   │
              │  • Transform API                │
              │  • DataKit API                  │
              └─────────────────────────────────┘
```

### 3.2.1 Why Server-Side Salesforce Connection?

| Concern | Browser-Direct | Node.js Backend |
|---|---|---|
| **CORS** | Blocked by Salesforce CORS policy unless org whitelists your domain | Not applicable — server-to-server calls |
| **Credentials** | OAuth tokens exposed in browser storage / network tab | Tokens never leave the server process |
| **Token refresh** | Complex client-side refresh logic, race conditions | Centralized refresh with retry, connection pooling |
| **Rate limiting** | Each browser tab is a separate caller | Backend batches and deduplicates requests |
| **Heavy processing** | Chunking/embedding previews freeze the UI thread | Server handles compute, streams results to client |
| **Caching** | Limited to browser cache / React Query | Redis or in-memory cache shared across all users |
| **Multi-tenant** | Each user manages their own connection | Connection pool with per-org isolation |
| **Audit logging** | Difficult to centralize | All API calls logged server-side |

### 3.3 Project Structure

```
intelligent-context/
│
├── app/                                # Next.js App Router (frontend pages)
│   ├── layout.tsx                      # Root layout with Sidebar, TopBar, Providers
│   ├── providers.tsx                   # React Query, Zustand, Theme providers
│   ├── page.tsx                        # Dashboard (/)
│   │
│   ├── pipeline/
│   │   ├── page.tsx                    # Pipeline list
│   │   └── [id]/
│   │       ├── page.tsx               # Pipeline Builder (/pipeline/:id)
│   │       └── test/
│   │           └── page.tsx           # Agent Tester (/pipeline/:id/test)
│   │
│   ├── test/
│   │   └── page.tsx                   # Standalone Agent Tester (/test)
│   │
│   ├── indexes/
│   │   ├── page.tsx                   # Search Index Manager (/indexes)
│   │   └── [id]/
│   │       └── page.tsx              # Index detail (/indexes/:id)
│   │
│   ├── explorer/
│   │   └── page.tsx                   # Data Explorer (/explorer)
│   │
│   ├── knowledge/
│   │   └── page.tsx                   # Knowledge Extraction (/knowledge)
│   │
│   └── api/                           # Next.js API Routes (backend proxy)
│       └── cdp/
│           ├── metadata/
│           │   └── route.ts           # GET /api/cdp/metadata
│           ├── dmo/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [name]/
│           │       └── route.ts       # GET, PUT, DELETE by DMO name
│           ├── query/
│           │   ├── sql/
│           │   │   └── route.ts       # POST /api/cdp/query/sql
│           │   └── v2/
│           │       └── route.ts       # POST /api/cdp/query/v2
│           ├── profile/
│           │   ├── route.ts           # GET metadata, POST query
│           │   └── [model]/
│           │       └── route.ts       # GET /api/cdp/profile/:model
│           ├── datastream/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [id]/
│           │       ├── route.ts       # GET, PUT, DELETE
│           │       └── run/
│           │           └── route.ts   # POST (trigger run)
│           ├── connection/
│           │   └── route.ts           # GET (list)
│           ├── ci/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [name]/
│           │       └── route.ts       # GET, PUT, DELETE, POST run
│           ├── segment/
│           │   └── route.ts           # GET (list), POST (create)
│           ├── ir/
│           │   └── route.ts           # GET (list), POST (create)
│           ├── activation/
│           │   └── route.ts           # GET (list), POST (create)
│           ├── sdm/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [name]/
│           │       ├── route.ts       # GET, PUT, DELETE, POST validate
│           │       ├── relationships/
│           │       │   └── route.ts   # CRUD relationships
│           │       └── metrics/
│           │           └── route.ts   # CRUD metrics
│           ├── transform/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [id]/
│           │       └── route.ts       # GET, PUT, DELETE, POST run/validate
│           ├── datagraph/
│           │   └── route.ts           # GET metadata, POST query
│           ├── dataspace/
│           │   └── route.ts           # GET (list)
│           ├── datakit/
│           │   ├── route.ts           # GET (list)
│           │   └── [id]/
│           │       └── deploy/
│           │           └── route.ts   # POST (deploy)
│           ├── event/
│           │   └── route.ts           # POST (publish)
│           ├── upload/
│           │   └── route.ts           # POST (file upload with multer)
│           ├── chunk-preview/
│           │   └── route.ts           # POST (server-side chunking preview)
│           ├── smart-defaults/
│           │   └── route.ts           # POST (AI analysis of uploaded docs)
│           └── agent-chat/
│               └── route.ts           # POST → SSE stream (agent Q&A)
│
├── server/                            # Salesforce service layer (server-only)
│   ├── salesforce/
│   │   ├── client.ts                  # SalesforceClient class (jsforce wrapper)
│   │   │                              #   - OAuth2 JWT bearer flow
│   │   │                              #   - Token refresh with retry
│   │   │                              #   - Connection pooling
│   │   ├── auth.ts                    # Token lifecycle, credential management
│   │   └── types.ts                   # Salesforce-specific response types
│   │
│   ├── services/                      # CDP API service classes (1:1 with API families)
│   │   ├── metadata.service.ts        # cdp_metadata, cdp_metadata_entities
│   │   ├── query.service.ts           # cdp_query_sql, cdp_query_v2, pagination
│   │   ├── profile.service.ts         # cdp_profile_query, cdp_profile_metadata
│   │   ├── dmo.service.ts             # cdp_dmo_list, get, create, update, delete, mappings
│   │   ├── datastream.service.ts      # cdp_datastream_list, create, run, etc.
│   │   ├── connection.service.ts      # cdp_connection_list, connectors
│   │   ├── ci.service.ts              # cdp_ci_list, get, create, run, validate
│   │   ├── segment.service.ts         # cdp_segment_list, create, publish
│   │   ├── ir.service.ts              # cdp_ir_list, create, run, publish
│   │   ├── activation.service.ts      # cdp_activation_list, create, targets
│   │   ├── sdm.service.ts             # cdp_sdm_*, relationships, metrics, dims
│   │   ├── transform.service.ts       # cdp_transform_list, create, run, validate
│   │   ├── datagraph.service.ts       # cdp_datagraph_metadata, query, lookup
│   │   ├── dataspace.service.ts       # cdp_dataspace_list, create, members
│   │   ├── datakit.service.ts         # cdp_datakit_list, deploy, undeploy
│   │   └── event.service.ts           # cdp_event_publish, publish_batch
│   │
│   ├── processing/                    # Server-side compute (never runs in browser)
│   │   ├── documentParser.ts          # PDF/DOCX/HTML text extraction (pdf-parse, mammoth)
│   │   ├── chunkingEngine.ts          # Chunking strategies (semantic, window, fixed, custom)
│   │   ├── embeddingOrchestrator.ts   # Embedding generation coordination
│   │   ├── smartDefaultsAnalyzer.ts   # AI-powered config recommendation
│   │   └── fileManager.ts            # Temp file storage, cleanup
│   │
│   └── middleware/
│       ├── auth.middleware.ts         # Verify session, attach SF connection
│       ├── rateLimit.middleware.ts    # Per-user rate limiting
│       ├── cache.middleware.ts        # Response caching (Redis or in-memory)
│       └── logger.middleware.ts       # Request/response audit logging
│
├── components/                        # Shared React components
│   ├── layout/
│   │   ├── AppShell.tsx               # Main layout wrapper
│   │   ├── Sidebar.tsx
│   │   └── TopBar.tsx
│   ├── ui/                            # shadcn/ui components
│   ├── pipeline/
│   │   ├── DocumentUploader.tsx
│   │   ├── SmartDefaultsButton.tsx
│   │   ├── PreProcessingConfig.tsx      # Noise elimination, language norm, image understanding
│   │   ├── ParsingConfig.tsx
│   │   ├── ChunkingConfig.tsx
│   │   ├── EmbeddingConfig.tsx
│   │   ├── PostProcessingConfig.tsx     # Metadata enrichment, semantic grouping, Raptor
│   │   ├── MetadataExtractionConfig.tsx
│   │   ├── PersonaContextConfig.tsx     # Persona-specific context lens configuration
│   │   ├── CodeExtensionEditor.tsx      # Custom logic hooks at any pipeline stage
│   │   ├── SummarizationConfig.tsx
│   │   ├── ChunkPreview.tsx
│   │   ├── DocumentViewer.tsx
│   │   ├── ChunkInspector.tsx
│   │   ├── PipelineStepper.tsx
│   │   └── PipelineValidation.tsx
│   ├── agent/
│   │   ├── ChatWindow.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── CitationCard.tsx
│   │   ├── SourceHighlighter.tsx
│   │   ├── ChunkRelevancePanel.tsx
│   │   ├── RetrievalDebugger.tsx
│   │   └── TestCaseManager.tsx
│   ├── index-manager/
│   │   ├── IndexList.tsx
│   │   ├── IndexDetail.tsx
│   │   ├── PublishWizard.tsx
│   │   ├── DataStreamLinker.tsx
│   │   ├── IndexHealthMonitor.tsx
│   │   └── IndexQueryTester.tsx
│   ├── explorer/
│   │   ├── DMOBrowser.tsx
│   │   ├── SchemaViewer.tsx
│   │   ├── SQLQueryEditor.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── ProfileViewer.tsx
│   │   └── DataGraphVisualizer.tsx
│   └── knowledge/
│       ├── EntityTypeConfig.tsx
│       ├── RelationshipMapper.tsx
│       ├── KnowledgeGraphPreview.tsx
│       └── ExtractionResults.tsx
│
├── lib/                               # Client-side utilities
│   ├── api/
│   │   └── client.ts                  # Fetch wrapper → calls /api/cdp/* (NOT Salesforce)
│   ├── hooks/                         # React Query hooks (call /api/cdp/* routes)
│   │   ├── useMetadata.ts
│   │   ├── useDMO.ts
│   │   ├── useSQLQuery.ts
│   │   ├── useProfiles.ts
│   │   ├── useDataStreams.ts
│   │   ├── useConnections.ts
│   │   ├── useCalculatedInsights.ts
│   │   ├── useSegments.ts
│   │   ├── useIdentityResolution.ts
│   │   ├── useActivations.ts
│   │   ├── useSemanticModels.ts
│   │   ├── useTransforms.ts
│   │   ├── useDataGraphs.ts
│   │   ├── useDataspaces.ts
│   │   ├── useDataKits.ts
│   │   ├── useEvents.ts
│   │   ├── useChunkPreview.ts         # Calls /api/cdp/chunk-preview
│   │   ├── useSmartDefaults.ts        # Calls /api/cdp/smart-defaults
│   │   └── useAgentChat.ts            # SSE client for /api/cdp/agent-chat
│   ├── stores/
│   │   ├── pipelineStore.ts           # Zustand: pipeline configuration state
│   │   ├── workspaceStore.ts          # Zustand: UI preferences, selected dataspace
│   │   └── chatStore.ts              # Zustand: agent tester conversation state
│   └── types/
│       ├── api.ts                     # Shared API response types
│       ├── pipeline.ts                # Pipeline configuration types
│       └── common.ts                  # Utility types
│
├── .env.local                         # SF credentials (NEVER in browser bundle)
│   # SF_LOGIN_URL=https://login.salesforce.com
│   # SF_CLIENT_ID=...
│   # SF_PRIVATE_KEY_PATH=./certs/server.key
│   # SF_USERNAME=integration@myorg.com
│
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 4. Screen-by-Screen Specification

### 4.1 Dashboard (`/`)

**Purpose:** At-a-glance view of all Intelligent Context pipelines, their health, and quick actions.

**Layout:**
```
┌────────────────────────────────────────────────────────────┐
│  [Logo]  Intelligent Context Workspace    [Dataspace ▼] [⚙]│
├────────┬───────────────────────────────────────────────────┤
│        │                                                   │
│ NAV    │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│        │  │ Pipelines│ │ Search   │ │ Documents│         │
│ • Dash │  │    12    │ │ Indexes  │ │ Processed│         │
│ • Build│  │ active   │ │    5     │ │   1,247  │         │
│ • Test │  └──────────┘ └──────────┘ └──────────┘         │
│ • Index│                                                   │
│ • Data │  Recent Configurations                            │
│ • Know.│  ┌──────────────────────────────────────────┐    │
│        │  │ Config Name │ Status │ Updated │ Actions │    │
│        │  │ Support KB  │ ✅ Live │ 2h ago │ [Edit]  │    │
│        │  │ Product Docs│ 🔄 Draft│ 1d ago │ [Edit]  │    │
│        │  │ HR Policies │ ⚠ Error│ 3d ago │ [Fix]   │    │
│        │  └──────────────────────────────────────────┘    │
│        │                                                   │
│        │  Quick Actions                                    │
│        │  [+ New Pipeline]  [Upload Documents]  [Run Test] │
│        │                                                   │
└────────┴───────────────────────────────────────────────────┘
```

**Data 360 APIs Used:**
- `cdp_metadata` — fetch all entities, count by type
- `cdp_datastream_list` — list active data streams
- `cdp_ci_list` — list calculated insights for health metrics
- `cdp_dataspace_list` — populate dataspace selector

**Key Components:**
- `PipelineOverviewCards` — summary counts with sparklines
- `RecentConfigurations` — table with status, timestamps, quick actions
- `DataStreamHealthWidget` — real-time health indicators
- `QuickActions` — CTA buttons for common workflows

---

### 4.2 Pipeline Builder (`/pipeline/:id?`)

**Purpose:** The core Intelligent Context configuration experience — the **Context Indexing Workspace**. A guided, step-by-step builder where users upload documents, configure the full metadata-driven processing pipeline, and preview results in real-time. Every stage is metadata-driven and extensible via Code Extension hooks.

**Layout — Split Pane with Stepper:**
```
┌────────────────────────────────────────────────────────────┐
│  Context Indexing Workspace: "Support KB"  [Smart Defaults✨]│
├────────┬───────────────────────────────────────────────────┤
│        │                                                   │
│ STEPS  │  LEFT PANE (Config)     │  RIGHT PANE (Preview)  │
│        │                         │                         │
│ ① Upload│  ┌─── Upload Zone ───┐ │  Document Preview      │
│ ② Pre-  │  │                   │ │  ┌──────────────────┐  │
│   Process│  │  📄 Drop files   │ │  │                  │  │
│ ③ Parse │  │  or click to     │ │  │  [Rendered doc   │  │
│ ④ Chunk │  │  browse           │ │  │   content with   │  │
│ ⑤ Embed │  │                   │ │  │   page breaks]   │  │
│ ⑥ Post- │  └───────────────────┘ │  │                  │  │
│   Process│                        │  │                  │  │
│ ⑦ Persona│                        │  └──────────────────┘  │
│ ⑧ Test  │                        │                         │
│ ⑨ Publish│                        │                         │
│        │                         │  └──────────────────┘  │
│        │  Uploaded Files:        │                         │
│        │  ✅ manual.pdf (2.3MB)  │  Chunk Overlay:        │
│        │  ✅ faq.docx (400KB)    │  [Toggle chunk         │
│        │  🔄 guide.pdf (loading) │   boundaries on doc]   │
│        │                         │                         │
├────────┤   [← Back]    [Next →]  │                         │
└────────┴─────────────────────────┴─────────────────────────┘
```

**Step Breakdown:**

**Step 1 — Upload Documents**
- Drag-and-drop zone accepting PDF, DOCX, TXT, HTML, CSV, audio (MP3/WAV), images (PNG/JPG)
- File list with upload progress, size, type icon
- Right pane shows rendered document preview
- API: `POST /api/cdp/upload` → server-side storage, `cdp_datastream_create` to initiate ingestion

**Step 2 — Pre-Processing Configuration** *(NEW)*
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Pre-Processing Pipeline     │  │ Pre-Processing Preview   │
│                             │  │                          │
│ ☑ Noise elimination         │  │ ┌────────────────────┐  │
│   (headers, footers, ads)   │  │ │ Before → After     │  │
│ ☑ Language normalization     │  │ │ comparison view    │  │
│   Detected: English (98%)   │  │ │ showing cleaned    │  │
│ ☑ Image understanding       │  │ │ document content    │  │
│   ☑ OCR for embedded images │  │ └────────────────────┘  │
│   ☑ Image captioning        │  │                          │
│ ☐ Audio transcription       │  │ Cleaning Report:         │
│                             │  │ • 12 headers removed     │
│ Code Extension:             │  │ • 3 images captioned     │
│ [+ Add custom pre-processor]│  │ • Language: EN (98%)     │
│                             │  │                          │
└─────────────────────────────┘  └──────────────────────────┘
```
- Runs on the Node.js backend (GPU-accelerated OCR and captioning)
- Code Extension hook: users can inject custom pre-processing logic (e.g., PII redaction, domain-specific cleanup)
- API: `POST /api/cdp/chunk-preview` with `stage=preprocess`

**Step 3 — Parsing Configuration**
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Parsing Strategy            │  │ Parsed Output Preview    │
│                             │  │                          │
│ ○ Auto-detect (recommended) │  │ ┌────────────────────┐  │
│ ○ Text extraction           │  │ │ Extracted text with │  │
│ ○ OCR (scanned documents)   │  │ │ formatting markers  │  │
│ ○ HTML-aware parsing        │  │ │ and structure tags   │  │
│ ○ Multi-modal (text+images) │  │ └────────────────────┘  │
│                             │  │                          │
│ Advanced:                   │  │ Parse Quality Score: 94% │
│ ☑ Preserve tables           │  │ ⚠ 2 images skipped      │
│ ☑ Extract headers           │  │                          │
│ ☐ Include page numbers      │  │                          │
└─────────────────────────────┘  └──────────────────────────┘
```

**Step 4 — Chunking Configuration**
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Chunking Strategy           │  │ Chunk Preview            │
│                             │  │                          │
│ ○ Semantic passage          │  │ Chunk 1 of 47  [< >]    │
│   (uses HTML tag boundaries)│  │ ┌────────────────────┐  │
│ ○ Window-based              │  │ │ ████████████████   │  │
│   (block-level elements)    │  │ │ ████ chunk text ██ │  │
│ ● Fixed-size (tokens)       │  │ │ ████████████████   │  │
│ ○ Raptor (hierarchical)     │  │ └────────────────────┘  │
│ ○ Custom regex              │  │                          │
│                             │  │ Tokens: 487 / 512       │
│ Parameters:                 │  │                          │
│ Chunk size: [512] tokens    │  │ Chunk Distribution:      │
│ Overlap:    [50]  tokens    │  │ ▁▃▅▇█▇▅▃▁ (histogram)  │
│ Min chunk:  [100] tokens    │  │ Avg: 438 tokens          │
│                             │  │ Total chunks: 47         │
│                             │  │                          │
│                             │  │ [View All Chunks ↗]      │
└─────────────────────────────┘  └──────────────────────────┘
```

**Step 5 — Embedding Configuration**
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Embedding Model             │  │ Embedding Visualization  │
│                             │  │                          │
│ Model: [OpenAI ada-002  ▼]  │  │  ┌──────────────────┐  │
│ Dimensions: 1536            │  │  │  2D t-SNE scatter │  │
│                             │  │  │  plot of chunk    │  │
│ Indexing Strategy:          │  │  │  embeddings with  │  │
│ ○ Vector only               │  │  │  semantic clusters│  │
│ ● Hybrid (vector + keyword) │  │  │  color-coded      │  │
│ ○ Keyword only              │  │  └──────────────────┘  │
│                             │  │                          │
│ Advanced:                   │  │ Clusters detected: 5     │
│ Similarity metric: [Cosine] │  │ Avg similarity: 0.82     │
│ Top-K retrieval: [5]        │  │                          │
└─────────────────────────────┘  └──────────────────────────┘
```

**Step 6 — Post-Processing & Enrichment** *(EXPANDED)*
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Metadata Extraction         │  │ Extraction Preview       │
│                             │  │                          │
│ ☑ Document title            │  │ Chunk 1:                 │
│ ☑ Section headings          │  │   title: "Getting Started│
│ ☑ Entity extraction         │  │   entities: [Product X,  │
│   Types: [Person, Org, ▼]   │  │     Support Team]        │
│ ☐ Date extraction           │  │   category: "Onboarding" │
│ ☑ Auto-categorization       │  │   summary: "This section │
│ ☑ Summarization             │  │     covers initial..."   │
│   Length: [2-3 sentences]   │  │                          │
│                             │  │ Chunk 2:                 │
│ Knowledge Extraction:       │  │   title: "Troubleshooting│
│ ☑ Extract entities          │  │   entities: [Error 404,  │
│ ☑ Extract relationships     │  │     Admin Console]       │
│ ☐ Build knowledge graph     │  │   ...                    │
└─────────────────────────────┘  └──────────────────────────┘
```

**Step 7 — Persona-Specific Context** *(NEW)*
```
┌─────────────────────────────┐  ┌──────────────────────────┐
│ Persona Configuration       │  │ Persona Preview          │
│                             │  │                          │
│ Personas: (same content,    │  │ Persona: [Sales Rep  ▼]  │
│  different context lens)    │  │                          │
│                             │  │ Query: "product features"│
│ ┌─────────────────────────┐│  │                          │
│ │ 🔵 Sales Rep            ││  │ Retrieved chunks (3):    │
│ │   Focus: revenue,       ││  │ 1. Pricing tiers...      │
│ │   pricing, competition  ││  │ 2. Competitive edge...   │
│ │   Relevance weight: 0.8 ││  │ 3. ROI calculator...     │
│ │   [Edit] [Remove]       ││  │                          │
│ └─────────────────────────┘│  │ vs. Engineer persona:    │
│ ┌─────────────────────────┐│  │ 1. API reference...      │
│ │ 🟢 Support Agent        ││  │ 2. Architecture...       │
│ │   Focus: troubleshooting││  │ 3. Config params...      │
│ │   resolution, guides    ││  │                          │
│ └─────────────────────────┘│  │ [Compare Personas]       │
│ ┌─────────────────────────┐│  │                          │
│ │ 🟠 Engineer             ││  │                          │
│ │   Focus: technical,     ││  │                          │
│ │   architecture, APIs    ││  │                          │
│ └─────────────────────────┘│  │                          │
│ [+ Add Persona]             │  │                          │
└─────────────────────────────┘  └──────────────────────────┘
```
- Each persona defines a context lens with focus keywords, relevance weighting, and metadata filters
- Preview panel runs the same query through different persona lenses for side-by-side comparison
- Personas map to separate search index configurations at publish time

**Step 8 — Agent Testing (see Section 4.3 for full detail)**

**Step 9 — Publish**
```
┌─────────────────────────────────────────────────────────────┐
│ Publish Configuration                                        │
│                                                              │
│ Search Index Name: [support-kb-v2          ]                 │
│ Target Data Stream: [Support Docs Stream  ▼]                 │
│ Dataspace: [default                       ▼]                 │
│                                                              │
│ Configuration Summary:                                       │
│ Personas to publish:                                         │
│ ☑ Sales Rep     → search index: support-kb-sales             │
│ ☑ Support Agent → search index: support-kb-support           │
│ ☑ Engineer      → search index: support-kb-engineering       │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐    │
│ │ Pre-process: Noise elimination + image captioning    │    │
│ │ Parsing:     Auto-detect with OCR fallback           │    │
│ │ Chunking:    Fixed-size, 512 tokens, 50 overlap      │    │
│ │ Embedding:   ada-002, 1536 dims, hybrid index        │    │
│ │ Post-process: Metadata enrichment + semantic grouping│    │
│ │ Personas:    3 configured (Sales, Support, Engineer) │    │
│ │ Documents:   3 sample files tested, 47 chunks preview│    │
│ │ Code Exts:   1 custom pre-processor (PII redaction)  │    │
│ └──────────────────────────────────────────────────────┘    │
│                                                              │
│ ⚠ Publishing will process all documents in the linked        │
│   data stream using this configuration.                      │
│                                                              │
│ [Cancel]                              [Publish Configuration]│
└─────────────────────────────────────────────────────────────┘
```

**Data 360 APIs Used (across all steps):**
- `cdp_dmo_list` / `cdp_dmo_get` — browse available data model objects
- `cdp_dmo_create` / `cdp_dmo_update` — create/modify DMOs for chunk storage
- `cdp_datastream_list` / `cdp_datastream_create` — manage ingestion streams
- `cdp_connection_list` / `cdp_connector_list` — list available data sources
- `cdp_query_sql` — run preview queries on chunked data
- `cdp_metadata` — fetch entity metadata for schema awareness
- `cdp_transform_create` / `cdp_transform_validate` — create and validate data transforms for the pipeline
- `cdp_sdm_create` / `cdp_sdm_validate` — define semantic data models for chunk schemas
- `cdp_datakit_deploy` — package and deploy the full pipeline configuration

---

### 4.3 Agent Tester (`/pipeline/:id/test` or `/test`)

**Purpose:** Interactive chat interface to validate RAG pipeline retrieval quality. Users ask natural-language questions and see which chunks the system retrieves, with full source attribution.

**Layout:**
```
┌──────────────────────────────────────────────────────────────────┐
│  Agent Tester — "Support Knowledge Base"    [Config: v2 ▼] [⚙] │
├──────────────────────────────┬───────────────────────────────────┤
│                              │                                   │
│  CHAT PANEL                  │  RETRIEVAL DEBUG PANEL            │
│                              │                                   │
│  ┌────────────────────────┐  │  Retrieved Chunks (5)             │
│  │ 🤖 How can I help you  │  │  ┌─────────────────────────────┐ │
│  │   test this pipeline?  │  │  │ Chunk #12         Score: 0.94│ │
│  └────────────────────────┘  │  │ Source: manual.pdf, p.14     │ │
│                              │  │ "To reset your password,     │ │
│  ┌────────────────────────┐  │  │ navigate to Settings > ..."  │ │
│  │ 👤 How do I reset my   │  │  │ [View Full] [View in Doc]   │ │
│  │   password?            │  │  └─────────────────────────────┘ │
│  └────────────────────────┘  │  ┌─────────────────────────────┐ │
│                              │  │ Chunk #7          Score: 0.87│ │
│  ┌────────────────────────┐  │  │ Source: faq.docx, §Security │ │
│  │ 🤖 To reset your       │  │  │ "Password resets can be..."  │ │
│  │   password, go to      │  │  │ [View Full] [View in Doc]   │ │
│  │   Settings > Security  │  │  └─────────────────────────────┘ │
│  │   > Reset Password.    │  │                                   │
│  │   [1] [2]              │  │  Retrieval Metrics:               │
│  │                        │  │  • Latency: 142ms                │
│  │   📎 Sources: 2 chunks │  │  • Top-K: 5                      │
│  └────────────────────────┘  │  • Avg relevance: 0.85           │
│                              │  • Strategy: Hybrid               │
│  ┌────────────────────────┐  │                                   │
│  │ Type a question...  [→]│  │  ┌─────────────────────────────┐ │
│  └────────────────────────┘  │  │ Relevance Distribution      │ │
│                              │  │ ▇▅▃▂▁ (bar chart)          │ │
│  Test Cases:                 │  └─────────────────────────────┘ │
│  [+ Add Test] [Run Suite]    │                                   │
│  ✅ "password reset" → pass  │                                   │
│  ✅ "billing question" → pass│                                   │
│  ❌ "refund policy" → fail   │                                   │
│                              │                                   │
└──────────────────────────────┴───────────────────────────────────┘
```

**Key Interactions:**
- Clicking citation numbers `[1] [2]` in chat scrolls the debug panel to that chunk
- "View in Doc" opens the document viewer with the chunk highlighted in context
- Test Case Manager lets users save question/expected-answer pairs and run them as a suite
- Retrieval Debugger shows similarity scores, latency, and chunk ranking

**Data 360 APIs Used:**
- `cdp_query_sql` — execute vector similarity search queries
- `cdp_profile_query` — search unified profiles for context
- `cdp_datagraph_query` — traverse data graph for related context
- `cdp_insights_query` — query calculated insights for analytics on retrieval

---

### 4.4 Search Index Manager (`/indexes`)

**Purpose:** View, manage, and monitor all published search indexes.

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  Search Indexes                          [+ New Index]      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name          │ Type   │ Chunks │ Status │ Updated  │   │
│  │───────────────┼────────┼────────┼────────┼──────────│   │
│  │ support-kb    │ Hybrid │ 2,341  │ 🟢 Live│ 2h ago   │   │
│  │ product-docs  │ Vector │ 5,102  │ 🟢 Live│ 1d ago   │   │
│  │ hr-policies   │ Keyword│   890  │ 🔴 Error│ 3d ago  │   │
│  │ sales-playbook│ Hybrid │ 1,456  │ 🟡 Building│ now   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ── Index Detail: support-kb ──                             │
│                                                             │
│  Configuration │ Health │ Query Tester │ Linked Streams     │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  Quick Query:                                               │
│  ┌───────────────────────────────────┐                     │
│  │ Search: [password reset      ] [🔍]│                     │
│  │                                   │                     │
│  │ Results (5):                      │                     │
│  │ 1. Chunk #12 — 0.94 relevance    │                     │
│  │ 2. Chunk #7  — 0.87 relevance    │                     │
│  │ 3. Chunk #34 — 0.79 relevance    │                     │
│  └───────────────────────────────────┘                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data 360 APIs Used:**
- `cdp_dmo_list` (filtered for search index DMOs) — list indexes
- `cdp_query_sql` — run test queries against indexes
- `cdp_datastream_list` — show linked data streams
- `cdp_ci_list` / `cdp_ci_get` — health and usage metrics

---

### 4.5 Data Explorer (`/explorer`)

**Purpose:** Browse and query the underlying Data 360 data model — DMOs, profiles, data graphs, and calculated insights.

**Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│  Data Explorer                               [Dataspace ▼]    │
├───────────────┬────────────────────────────────────────────────┤
│               │                                                │
│ ENTITY TREE   │  Tab: [Schema] [Query] [Profile] [Graph]      │
│               │                                                │
│ ▶ DMOs        │  ── SQL Query Editor ──                        │
│   ▶ Individual│  ┌──────────────────────────────────────────┐ │
│   ▶ Account   │  │ SELECT FirstName__c, LastName__c,        │ │
│   ▶ Case      │  │   Email__c                               │ │
│   ▶ [custom]  │  │ FROM Individual__dlm                     │ │
│ ▶ DLOs        │  │ WHERE City__c = 'San Francisco'          │ │
│ ▶ Calc Insights│  │ LIMIT 10                                 │ │
│ ▶ Segments    │  └──────────────────────────────────────────┘ │
│ ▶ Profiles    │  [Run Query ▶]         Rows: 10 | 142ms      │
│ ▶ Data Graphs │                                                │
│               │  ┌──────────────────────────────────────────┐ │
│               │  │ FirstName │ LastName │ Email              │ │
│               │  │───────────┼──────────┼────────────────────│ │
│               │  │ Jane      │ Smith    │ jane@example.com   │ │
│               │  │ John      │ Doe      │ john@example.com   │ │
│               │  └──────────────────────────────────────────┘ │
│               │                                                │
└───────────────┴────────────────────────────────────────────────┘
```

**Data 360 APIs Used:**
- `cdp_metadata` / `cdp_metadata_entities` — entity tree
- `cdp_dmo_list` / `cdp_dmo_get` — DMO schema details
- `cdp_query_sql` — SQL queries
- `cdp_profile_query` / `cdp_profile_metadata` — unified profile search
- `cdp_datagraph_metadata` / `cdp_datagraph_query` — data graph exploration
- `cdp_ci_list` / `cdp_ci_get` — calculated insights
- `cdp_segment_list` — segments
- `cdp_sdm_list` / `cdp_sdm_get` — semantic data models

---

### 4.6 Knowledge Extraction (`/knowledge`)

**Purpose:** Configure entity and relationship extraction from processed documents, with optional knowledge graph visualization.

**Layout:**
```
┌──────────────────────────────────────────────────────────────────┐
│  Knowledge Extraction            [Source Index ▼] [Run Extract] │
├──────────────────────────────┬───────────────────────────────────┤
│                              │                                   │
│  ENTITY CONFIGURATION        │  KNOWLEDGE GRAPH PREVIEW          │
│                              │                                   │
│  Entity Types to Extract:    │  ┌─────────────────────────────┐ │
│  ☑ Person                    │  │                             │ │
│  ☑ Organization              │  │    (Person)──works_at──▶    │ │
│  ☑ Product                   │  │       │        (Org)        │ │
│  ☐ Location                  │  │    mentions        │        │ │
│  ☑ Concept / Topic           │  │       ▼        produces     │ │
│  [+ Custom Entity Type]      │  │   (Product)◀───────┘        │ │
│                              │  │                             │ │
│  Relationship Types:         │  │  D3.js interactive graph    │ │
│  ☑ works_at (Person → Org)   │  │  with zoom, drag, filter   │ │
│  ☑ mentions (Doc → Entity)   │  └─────────────────────────────┘ │
│  ☑ produces (Org → Product)  │                                   │
│  [+ Custom Relationship]     │  Nodes: 234 │ Edges: 412         │
│                              │  [Filter by type ▼] [Export ↓]   │
│  ─────────────────────────── │                                   │
│  Extraction Results:         │  ── ENTITY DETAIL ──              │
│  ┌────────────────────────┐  │                                   │
│  │ Entity    │ Count │ Conf│  │  Selected: "Acme Corp" (Org)    │
│  │───────────┼───────┼─────│  │  Found in: 12 chunks            │
│  │ Person    │   87  │ 91% │  │  Relationships:                  │
│  │ Org       │   34  │ 94% │  │  ├─ 14 employees (Person)       │
│  │ Product   │   56  │ 88% │  │  ├─ 3 products (Product)        │
│  │ Concept   │  123  │ 82% │  │  └─ 2 partners (Org)            │
│  └────────────────────────┘  │  [View Source Chunks ↗]           │
│                              │                                   │
└──────────────────────────────┴───────────────────────────────────┘
```

**Key Interactions:**
- Clicking a node in the graph highlights its connections and shows detail in the right panel
- "View Source Chunks" links back to the Agent Tester / Chunk Inspector with the relevant chunks
- Export supports JSON-LD, CSV, and RDF formats for downstream use
- Custom entity/relationship types feed into the semantic data model

**Data 360 APIs Used:**
- `cdp_sdm_create` / `cdp_sdm_relationship_create` — define entity types and relationships
- `cdp_transform_create` — create extraction transforms
- `cdp_datagraph_metadata` / `cdp_datagraph_query` — query the resulting knowledge graph
- `cdp_query_sql` — query extracted entities

---

## 5. API Client Layer — Full Contract Mapping

### 5.1 Two-Tier API Architecture

The API layer is split into two tiers: **server-side service classes** that talk to Salesforce, and **client-side React Query hooks** that call the Next.js API routes. The browser never touches Salesforce directly.

**Tier 1 — Server: CDP Service Class (talks to Salesforce)**

```typescript
// server/services/dmo.service.ts
import { SalesforceClient } from '../salesforce/client';

export class DMOService {
  constructor(private sf: SalesforceClient) {}

  async list(dataspace?: string): Promise<DMO[]> {
    const conn = await this.sf.getConnection();
    const response = await conn.request({
      method: 'GET',
      url: `/services/data/v62.0/ssot/data-model-objects`,
      qs: dataspace ? { dataspace } : undefined,
    });
    return response.data as DMO[];
  }

  async get(dmoName: string): Promise<DMODetail> { /* ... */ }
  async create(payload: CreateDMORequest): Promise<DMO> { /* ... */ }
  async update(dmoName: string, payload: UpdateDMORequest): Promise<DMO> { /* ... */ }
  async delete(dmoName: string): Promise<void> { /* ... */ }
}
```

**Tier 2 — Next.js API Route (proxy endpoint)**

```typescript
// app/api/cdp/dmo/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { DMOService } from '@/server/services/dmo.service';
import { getSalesforceClient } from '@/server/salesforce/client';
import { withAuth, withRateLimit } from '@/server/middleware';

export async function GET(request: NextRequest) {
  await withAuth(request);
  await withRateLimit(request);

  const dataspace = request.nextUrl.searchParams.get('dataspace') ?? undefined;
  const service = new DMOService(getSalesforceClient());
  const dmos = await service.list(dataspace);

  return NextResponse.json(dmos, {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=60' },
  });
}
```

**Tier 3 — Client: React Query Hook (calls /api/cdp/*)**

```typescript
// lib/hooks/useDMO.ts
import { useQuery } from '@tanstack/react-query';

interface DMO {
  name: string;
  label: string;
  category: string;
  fields: DMOField[];
}

export function useDMOList(dataspace?: string) {
  return useQuery({
    queryKey: ['dmo', 'list', dataspace],
    queryFn: async () => {
      const params = dataspace ? `?dataspace=${dataspace}` : '';
      const res = await fetch(`/api/cdp/dmo${params}`);
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<DMO[]>;
    },
    staleTime: 5 * 60 * 1000,
  });
}
```

**Request flow:** `React Component → useDMOList() → fetch('/api/cdp/dmo') → DMOService.list() → Salesforce REST API`

### 5.2 Complete API-to-Feature Mapping

| CDP API (Salesforce) | Backend Service | API Route | Client Hook | Used In Feature |
|---|---|---|---|---|
| `cdp_metadata` | MetadataService | `/api/cdp/metadata` | `useMetadata` | Dashboard, Explorer, Pipeline |
| `cdp_metadata_entities` | MetadataService | `/api/cdp/metadata?entities` | `useMetadataEntities` | Explorer entity tree |
| `cdp_dmo_list` | DMOService | `GET /api/cdp/dmo` | `useDMOList` | Explorer, Pipeline, Index Mgr |
| `cdp_dmo_get` | DMOService | `GET /api/cdp/dmo/:name` | `useDMO` | Schema Viewer, Pipeline |
| `cdp_dmo_create` | DMOService | `POST /api/cdp/dmo` | `useCreateDMO` | Pipeline (chunk schema) |
| `cdp_dmo_update` | DMOService | `PUT /api/cdp/dmo/:name` | `useUpdateDMO` | Pipeline Builder |
| `cdp_dmo_delete` | DMOService | `DELETE /api/cdp/dmo/:name` | `useDeleteDMO` | Pipeline cleanup |
| `cdp_dmo_mapping_*` | DMOService | `/api/cdp/dmo/:name/mappings` | `useDMOMappings` | Pipeline (field mappings) |
| `cdp_query_sql` | QueryService | `POST /api/cdp/query/sql` | `useSQLQuery` | Explorer, Agent, Index Mgr |
| `cdp_query_sql_status` | QueryService | `GET /api/cdp/query/sql/:id` | `useQueryStatus` | Long-running query tracking |
| `cdp_query_sql_rows` | QueryService | `GET /api/cdp/query/sql/:id/rows` | `useQueryRows` | Paginated result fetching |
| `cdp_query_v2` | QueryService | `POST /api/cdp/query/v2` | `useQueryV2` | Legacy query support |
| `cdp_profile_query` | ProfileService | `POST /api/cdp/profile/:model` | `useProfileSearch` | Agent Tester, Profile Viewer |
| `cdp_profile_metadata` | ProfileService | `GET /api/cdp/profile` | `useProfileMetadata` | Profile schema browsing |
| `cdp_datastream_list` | DataStreamService | `GET /api/cdp/datastream` | `useDataStreams` | Dashboard, Publish Wizard |
| `cdp_datastream_create` | DataStreamService | `POST /api/cdp/datastream` | `useCreateDataStream` | Pipeline Builder |
| `cdp_datastream_run` | DataStreamService | `POST /api/cdp/datastream/:id/run` | `useRunDataStream` | Pipeline execution |
| `cdp_connection_list` | ConnectionService | `GET /api/cdp/connection` | `useConnections` | Data source selection |
| `cdp_connector_list` | ConnectionService | `GET /api/cdp/connection?connectors` | `useConnectors` | Connector types |
| `cdp_ci_list` | CIService | `GET /api/cdp/ci` | `useCalculatedInsights` | Dashboard, Analytics |
| `cdp_ci_get` | CIService | `GET /api/cdp/ci/:name` | `useCalculatedInsight` | Insight detail view |
| `cdp_ci_create` | CIService | `POST /api/cdp/ci` | `useCreateCI` | Pipeline analytics setup |
| `cdp_ci_run` | CIService | `POST /api/cdp/ci/:name/run` | `useRunCI` | Refresh metrics |
| `cdp_segment_list` | SegmentService | `GET /api/cdp/segment` | `useSegments` | Data Explorer |
| `cdp_segment_create` | SegmentService | `POST /api/cdp/segment` | `useCreateSegment` | Audience-specific config |
| `cdp_ir_list` | IRService | `GET /api/cdp/ir` | `useIdentityResolutions` | Pipeline (identity linking) |
| `cdp_activation_list` | ActivationService | `GET /api/cdp/activation` | `useActivations` | Publish Wizard |
| `cdp_activation_create` | ActivationService | `POST /api/cdp/activation` | `useCreateActivation` | Publishing output |
| `cdp_sdm_list` | SDMService | `GET /api/cdp/sdm` | `useSemanticModels` | Knowledge, Explorer |
| `cdp_sdm_create` | SDMService | `POST /api/cdp/sdm` | `useCreateSDM` | Chunk/entity schemas |
| `cdp_sdm_validate` | SDMService | `POST /api/cdp/sdm/:name/validate` | `useValidateSDM` | Schema validation |
| `cdp_sdm_query` | SDMService | `POST /api/cdp/sdm/:name/query` | `useSDMQuery` | Semantic layer queries |
| `cdp_sdm_relationship_*` | SDMService | `/api/cdp/sdm/:name/relationships` | `useSDMRelationships` | Knowledge graph |
| `cdp_sdm_metric_*` | SDMService | `/api/cdp/sdm/:name/metrics` | `useSDMMetrics` | Pipeline metrics |
| `cdp_transform_list` | TransformService | `GET /api/cdp/transform` | `useTransforms` | Pipeline Builder |
| `cdp_transform_create` | TransformService | `POST /api/cdp/transform` | `useCreateTransform` | Processing step creation |
| `cdp_transform_validate` | TransformService | `POST /api/cdp/transform/:id/validate` | `useValidateTransform` | Pre-publish validation |
| `cdp_transform_run` | TransformService | `POST /api/cdp/transform/:id/run` | `useRunTransform` | Execute processing |
| `cdp_datagraph_metadata` | DataGraphService | `GET /api/cdp/datagraph` | `useDataGraphMetadata` | Knowledge graph schema |
| `cdp_datagraph_query` | DataGraphService | `POST /api/cdp/datagraph` | `useDataGraphQuery` | Traverse relationships |
| `cdp_dataspace_list` | DataspaceService | `GET /api/cdp/dataspace` | `useDataspaces` | Global dataspace selector |
| `cdp_datakit_list` | DataKitService | `GET /api/cdp/datakit` | `useDataKits` | Pipeline packages |
| `cdp_datakit_deploy` | DataKitService | `POST /api/cdp/datakit/:id/deploy` | `useDeployDataKit` | One-click deployment |
| `cdp_event_publish` | EventService | `POST /api/cdp/event` | `usePublishEvent` | Real-time events |
| *(server-only)* | ProcessingService | `POST /api/cdp/upload` | `useUploadDocument` | Pipeline Builder upload |
| *(server-only)* | ProcessingService | `POST /api/cdp/chunk-preview` | `useChunkPreview` | Chunk preview (server compute) |
| *(server-only)* | ProcessingService | `POST /api/cdp/smart-defaults` | `useSmartDefaults` | AI config recommendations |
| *(server-only)* | ProcessingService | `POST /api/cdp/agent-chat` (SSE) | `useAgentChat` | Agent testing (streaming) |

---

## 6. State Management Design

### 6.1 Zustand Store — Pipeline Configuration

```typescript
interface PipelineStore {
  // Current pipeline being edited
  pipelineId: string | null;
  pipelineName: string;

  // Step state
  currentStep: number; // 0-8 (9 steps total)
  completedSteps: Set<number>;

  // Document upload
  uploadedFiles: UploadedFile[];

  // Pre-processing config (NEW)
  preProcessing: {
    noiseElimination: boolean;     // Remove headers, footers, ads
    languageNormalization: boolean; // Detect and normalize language
    imageUnderstanding: {
      ocrEnabled: boolean;         // OCR for embedded images (GPU)
      captioningEnabled: boolean;  // AI image captioning (GPU)
    };
    audioTranscription: boolean;
    customPreProcessors: CodeExtension[]; // User-defined hooks
  };

  // Parsing config
  parsingStrategy: 'auto' | 'text' | 'ocr' | 'html' | 'multimodal';
  parsingOptions: {
    preserveTables: boolean;
    extractHeaders: boolean;
    includePageNumbers: boolean;
  };

  // Chunking config
  chunkingStrategy: 'semantic' | 'window' | 'fixed' | 'custom';
  chunkingParams: {
    chunkSize: number;     // tokens
    overlap: number;       // tokens
    minChunkSize: number;  // tokens
    customRegex?: string;
  };

  // Embedding config
  embeddingModel: string;
  embeddingDimensions: number;
  indexingStrategy: 'vector' | 'hybrid' | 'keyword';
  similarityMetric: 'cosine' | 'euclidean' | 'dot_product';
  topK: number;

  // Post-processing & metadata extraction (EXPANDED)
  postProcessing: {
    metadataEnrichment: boolean;    // Enrich chunks with extracted metadata
    semanticGrouping: boolean;      // Group related chunks semantically
    raptorChunking: boolean;        // Advanced hierarchical chunking
    customPostProcessors: CodeExtension[]; // User-defined hooks
  };
  metadataConfig: {
    extractTitle: boolean;
    extractHeadings: boolean;
    extractEntities: boolean;
    entityTypes: string[];
    extractDates: boolean;
    autoCategories: boolean;
    summarize: boolean;
    summaryLength: string;
    knowledgeExtraction: boolean;   // Extract entities + relationships
    buildKnowledgeGraph: boolean;   // Build graph from extracted knowledge
  };

  // Persona-specific context (NEW)
  personas: PersonaConfig[];  // Array of persona definitions
  // Each PersonaConfig: { id, name, icon, focusKeywords, relevanceWeight, metadataFilters }

  // Code Extensions (NEW)
  codeExtensions: {
    preProcess: CodeExtension[];    // Custom hooks before parsing
    postProcess: CodeExtension[];   // Custom hooks after embedding
    custom: CodeExtension[];        // Hooks at any stage
  };
  // CodeExtension: { id, name, stage, code, language: 'javascript' | 'python', enabled }

  // Preview state
  chunks: ChunkPreview[];
  embeddings: EmbeddingPoint[];

  // Actions
  setStep: (step: number) => void;
  updatePreProcessingConfig: (config: Partial<PreProcessingConfig>) => void;
  updateParsingConfig: (config: Partial<ParsingConfig>) => void;
  updateChunkingConfig: (config: Partial<ChunkingConfig>) => void;
  updateEmbeddingConfig: (config: Partial<EmbeddingConfig>) => void;
  updatePostProcessingConfig: (config: Partial<PostProcessingConfig>) => void;
  addPersona: (persona: PersonaConfig) => void;
  removePersona: (id: string) => void;
  updatePersona: (id: string, config: Partial<PersonaConfig>) => void;
  addCodeExtension: (ext: CodeExtension) => void;
  resetPipeline: () => void;
  loadSmartDefaults: () => Promise<void>;
}
```

### 6.2 React Query — Server State (via Backend Proxy)

All Data 360 API calls go through `/api/cdp/*` routes — React Query caches the responses client-side, while the Node.js backend can independently cache at the server layer (Redis or in-memory).

```typescript
// lib/api/client.ts — all fetches go to /api/cdp/*, NEVER to Salesforce
const cdpFetch = async (path: string, options?: RequestInit) => {
  const res = await fetch(`/api/cdp${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(res.status, error.message);
  }
  return res.json();
};

// React Query client config
const queryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 min client cache
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
      onError: (err: ApiError) => {
        if (err.status === 401) window.location.href = '/login';
      },
    },
  },
};
```

### 6.3 Server-Side Caching Strategy

```typescript
// server/middleware/cache.middleware.ts
// Two-level cache: in-memory (fast, per-instance) + Redis (shared, persistent)

const CACHE_POLICIES = {
  metadata:    { ttl: 300, level: 'redis' },     // 5 min — rarely changes
  dmo_list:    { ttl: 300, level: 'redis' },     // 5 min
  dmo_detail:  { ttl: 60,  level: 'memory' },    // 1 min
  query:       { ttl: 0,   level: 'none' },      // never cache queries
  profile:     { ttl: 30,  level: 'memory' },    // 30s
  datastream:  { ttl: 60,  level: 'redis' },     // 1 min
  ci:          { ttl: 120, level: 'redis' },     // 2 min
  segment:     { ttl: 120, level: 'redis' },     // 2 min
  sdm:         { ttl: 300, level: 'redis' },     // 5 min
};
```

---

## 7. Smart Defaults — AI-Powered Configuration

The "Smart Defaults" feature analyzes uploaded sample documents and auto-generates an optimal pipeline configuration.

**How it works:**
1. User clicks "Smart Defaults" button
2. Client calls `POST /api/cdp/smart-defaults` with uploaded file references
3. Node.js backend retrieves files from temp storage, runs document analysis server-side (no client compute)
4. Server-side `SmartDefaultsAnalyzer` classifies document structure, content type, and complexity
5. Returns recommended configuration for all pipeline stages
6. User can accept, modify, or reject each recommendation

**Smart Default Rules Engine:**

| Document Characteristic | Recommended Config |
|---|---|
| Mostly text, well-structured HTML | Semantic chunking, 512 tokens |
| Scanned PDFs / images | OCR parsing, window-based chunking |
| Short FAQ-style docs | Semantic chunking, 256 tokens, no overlap |
| Long technical manuals | Fixed-size chunking, 1024 tokens, 100 overlap |
| Mixed text + tables | HTML-aware parsing, preserve tables, hybrid index |
| Audio files | Transcription + sentence-level chunking |
| Complex multi-topic docs | Raptor (hierarchical) chunking, persona-specific indexing |
| Image-heavy docs (diagrams) | Pre-process: OCR + image captioning, multi-modal parsing |

---

## 8. Phased Delivery Roadmap

### Phase 1 — Foundation & Backend (Weeks 1-3)
- Next.js project scaffolding (App Router + TypeScript + Tailwind)
- **Node.js backend**: SalesforceClient with OAuth2 JWT bearer flow, connection pooling
- **All CDP service classes** (server/services/*.service.ts) with typed responses
- **All API routes** (/app/api/cdp/*) with auth, rate limiting, caching middleware
- Client-side React Query hooks calling /api/cdp/* routes
- Authentication flow (session-based, credentials in env vars)
- Dashboard with live data from metadata and datastream APIs
- Data Explorer with SQL query editor

### Phase 2 — Pipeline Builder Core (Weeks 4-6)
- Document upload → multer on backend → temp storage
- **Server-side document parsing** (pdf-parse, mammoth, sharp for OCR)
- **Server-side chunking engine** with preview streaming to client
- Parsing, chunking, and embedding configuration panels
- Real-time chunk preview with distribution charts
- Smart Defaults engine (server-side AI analysis)
- Pipeline validation

### Phase 3 — Agent Testing (Weeks 7-8)
- Chat interface with **Server-Sent Events** for streaming responses
- Backend agent-chat route orchestrates: query → vector search → response generation
- Retrieval debug panel with chunk scoring
- Source attribution with document viewer integration
- Test case manager with automated suites

### Phase 4 — Publishing & Management (Weeks 9-10)
- Publish wizard with data stream linking
- Search Index Manager with health monitoring
- Index query tester
- DataKit packaging and deployment
- **WebSocket/SSE for live pipeline processing status**

### Phase 5 — Advanced Features (Weeks 11-12)
- Knowledge extraction and graph visualization
- Embedding scatter plot visualization (D3.js)
- Conversation memory configuration
- Intelligent document processing templates
- **Redis caching layer** for multi-user performance
- Performance optimization and polish

---

## 9. Key Differentiators vs. Existing Salesforce UI

| Area | Existing Salesforce UI | Reimagined Next.js App |
|---|---|---|
| **Chunk Preview** | Basic list view | Split-pane with document overlay, chunk boundary visualization, token distribution histogram |
| **Embedding Visualization** | None | Interactive 2D t-SNE scatter plot with cluster detection |
| **Agent Testing** | Single chat window | Dual-pane with retrieval debugger, relevance scores, latency metrics, and test case management |
| **Source Attribution** | Click-to-view | Inline citation numbers linking to highlighted document regions |
| **Data Exploration** | Separate Salesforce pages | Unified SQL editor + visual schema browser + profile viewer |
| **Pipeline Config** | Form-based wizard | Guided stepper with real-time preview at every stage |
| **Smart Defaults** | One-click, opaque | Transparent recommendations with per-stage accept/reject |
| **Knowledge Graph** | Not visualized | Interactive D3.js graph with entity/relationship exploration |
| **Responsive Design** | Desktop-only | Responsive layout for tablet and desktop |
| **Architecture** | Browser-direct to Salesforce | Node.js backend proxy — no CORS, secure credentials, server-side compute |

---

## 10. Non-Functional Requirements

- **Authentication:** OAuth 2.0 JWT bearer flow on the Node.js backend (server-to-server, no browser redirect). User sessions managed via signed HTTP-only cookies or JWT tokens. Salesforce credentials stored in environment variables or a vault — never exposed to the client.
- **Security:** All Salesforce API calls happen server-side only. No OAuth tokens, API keys, or Salesforce endpoints are exposed to the browser. CSRF protection on all mutation routes. Rate limiting per user/IP.
- **Performance:** First contentful paint < 2s via Next.js server components for data-heavy pages (Dashboard, Index Manager). Two-level caching: React Query on the client (5 min stale time) + Redis/in-memory on the server. Heavy processing (chunking, parsing, embedding) runs on the Node.js server, streamed to client via SSE.
- **Scalability:** Connection pooling on the backend supports multiple concurrent users. Stateless API routes allow horizontal scaling. Optional Redis for shared cache across instances.
- **Accessibility:** WCAG 2.1 AA compliant, keyboard navigable, screen reader friendly (via shadcn/ui).
- **Error Handling:** Global error boundary on client. Backend returns structured error JSON with status codes. React Query retry with exponential backoff on transient failures. 401 responses trigger re-authentication flow.
- **Testing:** Vitest for unit tests (both client hooks and server services), Playwright for E2E, MSW for mocking `/api/cdp/*` routes in development and tests.
- **Deployment:** Deployable as a single Next.js app (Vercel, Docker, or standalone Node.js). Environment-specific config via `.env.local` / `.env.production`. Docker Compose for local dev with optional Redis container.
- **Bundle Size:** Code-split by route via Next.js App Router. D3 visualizations lazy-loaded. Server components reduce client JS for read-heavy pages.

---

## 11. Deployment Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Production Deployment                     │
│                                                              │
│  ┌─────────────┐    ┌──────────────────────────────────┐    │
│  │   Browser    │───▶│   Next.js App (Vercel / Docker)  │    │
│  │   (Client)   │    │                                  │    │
│  │              │    │   ┌───────────┐  ┌───────────┐  │    │
│  │  • React UI  │◀───│   │  SSR /    │  │  API      │  │    │
│  │  • Zustand   │    │   │  RSC      │  │  Routes   │  │    │
│  │  • RQ Cache  │    │   │  Pages    │  │ /api/cdp/*│  │    │
│  └─────────────┘    │   └───────────┘  └─────┬─────┘  │    │
│                      │                        │        │    │
│                      │   ┌────────────────────┴──────┐ │    │
│                      │   │  Salesforce Service Layer  │ │    │
│                      │   │  (jsforce + services/*.ts) │ │    │
│                      │   └────────────────────┬──────┘ │    │
│                      └────────────────────────┼────────┘    │
│                                               │             │
│  ┌──────────┐                                 │             │
│  │  Redis   │ (optional shared cache)         │             │
│  └──────────┘                                 │             │
│                                               ▼             │
│                              ┌─────────────────────────┐    │
│                              │  Salesforce Data 360    │    │
│                              │  REST APIs              │    │
│                              └─────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

**Environment Variables (server-only, never in client bundle):**
```bash
# .env.local
SF_LOGIN_URL=https://login.salesforce.com
SF_CLIENT_ID=3MVG9...
SF_PRIVATE_KEY_PATH=./certs/server.key
SF_USERNAME=integration@myorg.com
REDIS_URL=redis://localhost:6379        # optional
SESSION_SECRET=<random-32-chars>
```

---

*This specification provides sufficient detail to begin prototype development immediately. Each screen has defined layouts, component hierarchies, API contracts (3-tier: client hook → API route → server service → Salesforce), and state management patterns. The Node.js backend ensures secure, performant, and scalable access to Salesforce Data 360 APIs. The phased roadmap enables incremental delivery with value at each milestone.*
