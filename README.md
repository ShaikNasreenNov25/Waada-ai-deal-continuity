# Waada (वादा) — AI-Powered Deal Continuity Agent

> **When a sales representative leaves, the deal's memory shouldn't leave with them.**
>
> Every promise remembered. Every resolved objection preserved. Every handoff seamless.

**Waada** (वादा) means *Promise* in Hindi.

Waada is an AI-powered **Deal Continuity Agent** designed to preserve critical customer knowledge when a sales representative leaves an organization or transfers an account to another team member.

It transforms historical customer conversations from emails, Slack messages, and call transcripts into actionable account intelligence using **Hindsight AI Memory**.

Unlike traditional CRM systems and ordinary AI summarization tools, Waada focuses on understanding what happened throughout an account's history, what the sales team promised, which objections have already been resolved, and what the next account owner needs to know before interacting with the customer.

The goal is simple: **Never lose a customer promise, never repeat a resolved objection, and never let an important deal insight disappear during a handoff.**

---

## The Problem

Sales teams depend heavily on individual representatives to maintain customer relationships and remember important deal details.

When a representative leaves the organization, changes roles, or transfers an account, valuable knowledge can disappear with them.

Some critical information is often buried in conversations rather than properly documented in CRM systems.

### Real-World Challenges

- **Lost Commitments:** Promises made to customers through emails or meetings may never be properly recorded or followed up on.
- **Repeated Objections:** A new representative may unknowingly bring up an objection that was already addressed and resolved.
- **Scattered Information:** Customer context is distributed across emails, Slack conversations, and meeting transcripts.
- **Incomplete Handoffs:** CRM records often contain deal stages and basic notes but lack the complete history behind customer decisions.
- **Lost Relationship Context:** Important stakeholder preferences, expectations, concerns, and previous decisions may not reach the new account owner.
- **Time-Consuming Research:** New representatives spend hours reviewing old conversations to understand an existing customer relationship.

**The result:** Broken commitments, repeated conversations, poor customer experiences, and potentially lost business opportunities.

---

## Our Solution — Waada

Waada acts as an intelligent memory layer for customer accounts.

It collects historical interactions from a departing sales representative and organizes them into a persistent, account-specific memory.

When a new representative takes ownership of an account, Waada provides an actionable account brief containing:

- Promises and commitments that still need attention.
- Previously raised objections and how they were resolved.
- Important stakeholder information.
- Historical decisions and account context.
- Changes in customer expectations over time.
- Evidence-backed answers to questions about the account.

Instead of forcing a new representative to manually read hundreds of conversations, Waada helps them understand the account's history and continue the relationship with confidence.

---

## Key Features

### 1. Intelligent Account Brief

Provides a structured overview of an account's history and current situation.

The brief prioritizes actionable information instead of presenting another generic conversation summary.

It highlights:

- Account overview.
- Open commitments.
- Important stakeholder context.
- Resolved objections and potential landmines.
- Historical account insights.
- Consolidated patterns learned from previous interactions.

### 2. Promise Ledger

A dedicated view of commitments made by the sales team to customers.

Waada identifies promises from historical conversations and organizes them into an actionable ledger.

Examples include:

- Sending a product demonstration.
- Sharing a technical document.
- Providing updated pricing.
- Arranging a meeting with the engineering team.
- Delivering a requested feature update.

The objective is to ensure that commitments made by the previous representative are not forgotten during the transition.

### 3. Landmine Detection

One of Waada's important differentiators.

A landmine represents an objection, concern, or sensitive issue that has already been discussed and resolved.

Waada retrieves these historical situations so that the new representative does not unintentionally reopen an issue or repeat an unsuccessful conversation.

For example:

A customer previously raised concerns about implementation costs. The sales team discussed the pricing structure and resolved the concern.

When another representative takes over, Waada highlights this context so they can avoid restarting the same discussion without understanding its history.

### 4. AI-Powered Ask

An interactive question-answering interface that allows representatives to ask questions about an account's history.

Examples:

- What did we promise this customer?
- Which objections have already been resolved?
- Who is the main decision-maker?
- What were the customer's major concerns?
- What changed since July?
- Why was the implementation timeline postponed?

Waada retrieves relevant historical information from Hindsight memory and generates answers supported by citations.

It is designed to answer from recalled account evidence rather than inventing missing historical details.

### 5. Temporal Memory

Customer relationships evolve over time.

Waada preserves the original timestamps of imported interactions, allowing it to answer questions about how an account has changed.

For example:

"What changed since July?"

Instead of producing a flat summary, Waada can identify changes in customer expectations, decisions, commitments, and timelines across different periods.

### 6. CRM vs Summary vs Waada Comparison

Waada complements existing CRM systems instead of attempting to replace them.

The Compare page presents three perspectives side by side:

| Approach | What it provides |
|---|---|
| CRM-only | Traditional account information and recorded deal details |
| Summary-only | A condensed overview of historical conversations |
| Waada | Memory-based account intelligence with commitments, resolved objections, temporal context, and evidence |

This makes the value of persistent account memory visible through comparison rather than simply claiming that it is better.

### 7. Historical Data Import

Import historical customer interactions into the appropriate account memory.

Supported import categories include:

- Email exports.
- Slack conversation exports.
- Call and meeting transcripts.
- Other supported interaction files.

Waada uses stable document identifiers to prevent duplicate interactions during re-imports.

### 8. Persistent Account Memory

Each customer account receives its own Hindsight memory bank.

This keeps historical information organized by account and allows the system to retrieve relevant knowledge when generating briefs, identifying commitments, and answering questions.

---

## How Waada Works

<pre>
  Historical Customer Interactions
                 |
                 v
  +-----------------------------+
  |        Data Sources         |
  |                             |
  |  Emails | Slack | Calls     |
  |       Transcripts           |
  +-----------------------------+
                 |
                 v
  +-----------------------------+
  |       Data Ingestion        |
  |                             |
  |  Parse and Normalize Data   |
  |  Preserve Timestamps        |
  |  Generate Stable IDs        |
  |  Prevent Duplicate Imports  |
  +-----------------------------+
                 |
                 v
  +-----------------------------+
  |      Hindsight Memory       |
  |                             |
  |  Account-Specific Memory    |
  |  Retain Historical Context  |
  |  Recall Relevant Evidence   |
  |  Reflect Learned Patterns   |
  +-----------------------------+
                 |
                 v
  +-----------------------------+
  |       Waada AI Agent        |
  |                             |
  |  Promise Extraction         |
  |  Landmine Detection         |
  |  Account Brief Generation   |
  |  Contextual Question Answer |
  |  Temporal Analysis          |
  +-----------------------------+
                 |
                 v
  +-----------------------------+
  |       Waada Web App         |
  |                             |
  |  Brief | Promises | Ask     |
  |  Sources | Compare          |
  +-----------------------------+
                 |
                 v
       Seamless Account Handoff
</pre>

---

## Powered by Hindsight AI Memory

Waada uses [Hindsight](https://github.com/vectorize-io/hindsight) as its persistent memory engine.

Rather than treating every conversation as an isolated input, Waada retains historical interactions and retrieves relevant information when the account owner needs it.

### How We Use Hindsight

**1. Retain**

Every imported interaction is retained with:

- Its original timestamp.
- Interaction type and title.
- Stable document identifier.
- Account-specific memory association.

This helps preserve historical context and prevents duplicate records during repeated imports.

**2. Recall**

Waada performs targeted memory recalls for specific tasks.

Examples:

- Promises made by the sales team.
- Objections raised by the customer and how they were resolved.
- Stakeholder roles and responsibilities.
- Changes in customer expectations and decisions.

The recalled information is used to extract structured, evidence-supported results.

**3. Reflect**

Waada uses Hindsight's `report()` capability to retrieve consolidated learned patterns for an account.

These patterns add broader historical context to the account brief.

**4. Temporal Understanding**

Original interaction dates are preserved, enabling the system to retrieve and compare information across different periods.

This makes questions such as "What changed since July?" possible without reducing the entire account history to a single static summary.

### Memory Architecture

- One dedicated memory bank per account.
- Account-specific memory mission.
- Persistent interaction history.
- Targeted recall for different agent tasks.
- Evidence-backed responses.
- Temporal context preservation.

Only the memory layer communicates directly with the Hindsight SDK. The remaining application uses a shared Memory contract to maintain separation between the application logic and memory implementation.

---

## Application Modules

| Module | Purpose |
|---|---|
| Dashboard | Account overview and account-level insights |
| Brief | Consolidated account intelligence and handoff context |
| Promises | Open commitments and promise ledger |
| Ask | Conversational questions with historical citations |
| Sources | Import and manage historical interaction data |
| Compare | Compare CRM, summary-only, and Waada approaches |
| Integrations | Integration configuration and available connectors |
| Pipeline | Account and pipeline overview |
| Settings | LLM configuration and application settings |

---

## Technology Stack

| Technology | Purpose |
|---|---|
| TypeScript | Application development |
| TanStack Start | Full-stack web application framework |
| React | Frontend UI development |
| Tailwind CSS | UI styling |
| Hindsight | Persistent AI memory |
| Groq | LLM inference |
| Node.js | JavaScript runtime |
| pnpm | Package management |
| MCP | Model Context Protocol server |

---

## Project Structure

The project follows a modular monorepo architecture with separate packages for the web application, core business logic, and MCP server.

```text
waada/
│
├── apps/
│   └── web/
│       └── src/
│           ├── routes/
│           │   ├── Dashboard
│           │   ├── Brief
│           │   ├── Promises
│           │   ├── Ask
│           │   ├── Sources
│           │   ├── Compare
│           │   ├── Integrations
│           │   ├── Pipeline
│           │   └── Settings
│           │
│           ├── components/
│           ├── lib/
│           └── ...
│
├── packages/
│   │
│   ├── core/
│   │   └── src/
│   │       ├── agent/
│   │       │   ├── ledger.ts
│   │       │   ├── landmines.ts
│   │       │   ├── ask.ts
│   │       │   └── report.ts
│   │       │
│   │       ├── memory/
│   │       │   └── hindsight.ts
│   │       │
│   │       ├── ingest/
│   │       │   └── pipeline.ts
│   │       │
│   │       ├── connectors/
│   │       ├── llm/
│   │       ├── models/
│   │       ├── config/
│   │       └── store/
│   │
│   └── mcp/
│       └── ...
│
├── seed/
│   └── acme/
│       └── Synthetic account interaction dataset
│
├── docs/
│   ├── connectors/
│   ├── decisions/
│   │   └── llm/
│   │       └── evals.md
│   ├── mcp.md
│   └── PROGRESS.md
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── ARCHITECTURE.md
├── DEMO_SCRIPT.md
├── MARKET_ANALYSIS.md
├── SETUP.md
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

*Note: This is a logical overview of the main modules and known source files. Keep the directory names aligned with the actual repository before publishing.*

### Package Responsibilities

**`apps/web`**

Contains the user-facing application, account dashboard, navigation, and interactive interfaces.

**`packages/core`**

Contains the shared application logic, including:

- Memory abstraction and Hindsight integration.
- Data ingestion and parsing.
- AI agent functionality.
- Promise and landmine extraction.
- LLM communication.
- Data models and storage.
- Connector implementations.

**`packages/mcp`**

Provides an MCP server that exposes Waada's account intelligence to compatible MCP clients.

Available tools include:

- `list_accounts`
- `brief`
- `list_commitments`
- `list_landmines`
- `ask`
- `compare`
- `import_path`

**`seed/acme`**

Contains a synthetic dataset of 33 interactions used for testing and demonstrating the application.

---

## Getting Started

Follow these steps to run Waada locally.

### Prerequisites

Make sure you have:

- Node.js 22 or later.
- pnpm.
- A Hindsight endpoint (Cloud or local).
- A Groq API key or another supported LLM configuration.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd waada
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Configure your Hindsight connection:

```env
HINDSIGHT_BASE_URL=your_hindsight_endpoint
HINDSIGHT_API_KEY=your_hindsight_api_key
GROQ_API_KEY=your_groq_api_key
```

For a local Hindsight instance, configure the appropriate local endpoint and credentials according to your Hindsight setup.

Keep your API keys private. Never commit `.env` or credentials to GitHub.

### 4. Start the Application

```bash
pnpm --filter web dev
```

Open your browser:

```text
http://localhost:3000
```

### 5. Import Sample Data

1. Create an account in Waada.
2. Navigate to the Sources tab.
3. Import the sample dataset available in `seed/acme/`.
4. Allow the application to process and retain the interactions.
5. Open the Brief page to explore the account intelligence.
6. Navigate to Promises and Ask to explore the extracted commitments and historical answers.

### 6. Configure the LLM

Add your Groq API key through:

**Settings → LLM**

Alternatively, configure `GROQ_API_KEY` in your `.env` file.

For additional configuration and troubleshooting, refer to [SETUP.md](SETUP.md).

---

## Evaluation and Current Status

Waada's core workflow has been implemented and tested using a synthetic account dataset.

### Working Functionality

- Historical interaction import.
- Account-specific Hindsight memory creation.
- Interaction retention with timestamps and stable identifiers.
- AI-powered account brief generation.
- Promise ledger extraction.
- Landmine detection.
- Evidence-backed question answering.
- Temporal account-history queries.
- CRM vs summary vs Waada comparison.
- MCP server functionality.

### Current Limitations

We believe in transparent development and reporting actual implementation status.

- Ledger extraction and judgement on free-tier LLM models still need improvement.
- Evaluation results are mixed, and in one recorded evaluation, the summary-only baseline performed better than Waada.
- Slack, Gmail, and HubSpot connector cores exist, but their web-based connect and sync workflows are currently on hold.
- File import is the supported data ingestion method at present.
- Live meeting capture is not yet implemented.

Evaluation details and development progress are documented in:

- [LLM Evaluation Results](docs/decisions/llm/evals.md)
- [Project Progress](docs/PROGRESS.md)

---

## Future Enhancements

Our future development direction includes:

- Completing Gmail, Slack, and HubSpot authentication and synchronization workflows.
- Adding automated historical interaction synchronization.
- Improving promise extraction accuracy and confidence.
- Enhancing temporal reasoning across longer account histories.
- Adding richer stakeholder relationship mapping.
- Improving commitment tracking and follow-up workflows.
- Introducing more comprehensive evaluation datasets.
- Expanding live meeting and transcript capture capabilities.

---

## Why Waada?

Traditional CRM systems help organizations track customers and deals.

AI summarization tools help teams understand what happened in previous conversations.

**Waada focuses on what the next representative needs to remember and act upon.**

It preserves the commitments, decisions, objections, and historical context that make customer relationships continuous, even when the people managing those relationships change.

| Without Waada | With Waada |
|---|---|
| Manually review old conversations | Retrieve relevant account history |
| Risk forgetting previous promises | Identify outstanding commitments |
| Accidentally repeat resolved objections | Surface historical landmines |
| Lose important account context | Preserve persistent account memory |
| Spend time reconstructing decisions | Ask questions with supporting evidence |

---

## Documentation

Explore the additional project documentation:

- [Setup Guide](SETUP.md) — Installation and configuration.
- [Architecture](ARCHITECTURE.md) — System architecture and component relationships.
- [Demo Script](DEMO_SCRIPT.md) — Demonstration workflow.
- [Agent and Module Contracts](AGENTS.md) — Technical decisions and module contracts.
- [Market Analysis](MARKET_ANALYSIS.md) — Product positioning and market risks.
- [Project Progress](docs/PROGRESS.md) — Implementation status.
- [MCP Documentation](docs/mcp.md) — MCP server setup.
- [Connector Documentation](docs/connectors/) — Available connector implementation guides.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">

**Waada — Every Promise Remembered. Every Handoff Seamless.**

*Because customer relationships should never start from zero.*

</p>
