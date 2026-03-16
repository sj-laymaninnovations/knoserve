<div align="center">

# 🧠 Knoserve

### Serve knowledge to AI agents. Not raw HTML.

**An open protocol for agent-optimized content delivery.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Spec Version](https://img.shields.io/badge/spec-v0.1--draft-orange.svg)](spec/SPEC.md)

</div>

---

## The Problem

Every day, AI agents crawl billions of web pages designed for human eyes. They parse navigation menus, cookie banners, ad slots, and JavaScript-rendered layouts just to extract the knowledge buried underneath. It's wasteful for everyone:

- **Site operators** absorb crawler traffic that returns no value
- **AI systems** waste compute parsing formats never designed for them
- **Users** get lower-quality AI responses built on lossy HTML extraction

The current options are binary: **block AI crawlers** (lose distribution) or **let them scrape raw HTML** (waste everyone's resources).

## The Solution

**Knoserve** is a third option: **serve AI agents purpose-built knowledge documents** at the edge, while humans continue to see your rich multimedia site.

```
Human visitor  →  yoursite.com/transformers  →  Rich page with videos, visuals, nav
AI agent       →  yoursite.com/transformers  →  Structured knowledge unit (Knoserve format)
```

It's content negotiation for the age of AI. Like how APIs serve JSON while browsers get HTML — Knoserve serves structured knowledge to agents while humans get the full experience.

## How It Works

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Visitor     │────▶│  Cloudflare Edge  │────▶│  Your Origin    │
│  (human/bot) │     │  (Knoserve Worker)│     │  Server         │
└─────────────┘     └──────────────────┘     └─────────────────┘
                           │
                    Detect User-Agent
                           │
                    ┌──────┴──────┐
                    ▼             ▼
              Human visitor   AI agent
                    │             │
                    ▼             ▼
              Normal HTML    Knoserve doc
              (your site)    (/knoserve/*.md)
```

1. **Detect**: A Cloudflare Worker (or other WAF/edge function) identifies AI crawler User-Agents
2. **Route**: Instead of serving your HTML page, route to the Knoserve-formatted version
3. **Serve**: The agent receives a structured, metadata-rich knowledge document optimized for ingestion

## Quick Start

### 1. Create a Knoserve document

Create a `/knoserve/` directory in your site's root. For each page or topic, add a structured markdown file:

```markdown
---
knoserve: v0.1
title: "How Transformer Attention Works"
topic_id: transformers-attention
updated: 2026-03-16
human_url: https://yoursite.com/blog/transformer-attention
license: CC-BY-4.0
concepts: ["attention-mechanism", "self-attention", "multi-head-attention"]
prerequisites: ["linear-algebra-basics", "neural-network-fundamentals"]
---

# Transformer Attention

## Concepts

### Attention Mechanism
**concept_id**: attention-mechanism
**difficulty**: intermediate
**summary**: Attention computes weighted relationships between all positions
in a sequence simultaneously, replacing sequential processing with parallel
weighted lookups using Query, Key, and Value matrices.

#### Core Knowledge
[Structured explanation optimized for agent consumption...]

#### Formal Definition
attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) V

#### Implementation
\```python
def attention(query, key, value):
    d_k = query.size(-1)
    scores = torch.matmul(query, key.transpose(-2, -1)) / math.sqrt(d_k)
    return torch.matmul(scores.softmax(dim=-1), value)
\```
```

### 2. Deploy the Cloudflare Worker

```bash
# Clone the repo
git clone https://github.com/sj-laymaninnovations/knoserve.git

# Install wrangler CLI
npm install -g wrangler

# Configure your domain
cp worker/wrangler.example.toml worker/wrangler.toml
# Edit wrangler.toml with your zone/route

# Deploy
cd worker && wrangler deploy
```

### 3. Verify

```bash
# Human request (normal HTML)
curl -s https://yoursite.com/blog/transformers | head -5
# → <!DOCTYPE html>...

# Agent request (Knoserve document)
curl -s -H "User-Agent: ClaudeBot/1.0" https://yoursite.com/blog/transformers | head -5
# → ---
# → knoserve: v0.1
# → title: "How Transformer Attention Works"
```

## The Knoserve Format

Knoserve documents are structured Markdown with YAML frontmatter, designed for three audiences:

| Consumer | What They Get |
|---|---|
| **LLM agents** | Structured knowledge with concept graphs, prerequisites, skill definitions |
| **RAG pipelines** | Clean, chunking-friendly text with explicit concept boundaries |
| **Human developers** | Readable documentation (secondary audience — it's still valid Markdown) |

### Key Format Features

- **YAML frontmatter** with standardized metadata (topic, prerequisites, license, update date)
- **Concept graph** showing dependency relationships between ideas
- **Structured concept entries** with consistent schema (id, difficulty, summary, formal definition, implementation, references)
- **Skill definitions** in YAML describing what capabilities an agent gains from ingesting the content
- **Cross-references** to external learning resources (videos, papers, courses)

See the full [Format Specification](spec/SPEC.md) for details.

## Project Structure

```
knoserve/
├── README.md                  # You are here
├── LICENSE                    # MIT
├── spec/
│   └── SPEC.md               # The Knoserve format specification
├── worker/
│   ├── index.js              # Cloudflare Worker reference implementation
│   ├── wrangler.example.toml # Worker configuration template
│   └── README.md             # Worker deployment guide
├── examples/
│   └── happy-llm-ch2.md      # Full example: Transformer architecture chapter
├── tools/
│   ├── generate/             # Tools to generate Knoserve docs from existing content
│   └── validate/             # Validator for Knoserve format compliance
└── docs/
    ├── PHILOSOPHY.md          # Why this exists
    ├── ADOPTION.md            # Guide for site operators
    └── AGENT-GUIDE.md         # Guide for agent/tool developers
```

## Why Open Source?

Knoserve only works if it's a shared standard, not a proprietary format. The spec, the worker, and the tools are all MIT licensed. We want this on every site that has knowledge worth sharing with AI systems.

The value isn't in the format — it's in the ecosystem of sites serving structured knowledge and agents that know how to consume it.

## Roadmap

- [x] Format specification v0.1 (draft)
- [x] Cloudflare Worker reference implementation
- [x] First example document (Happy-LLM Chapter 2)
- [ ] Format validator CLI tool
- [ ] Generator tool (convert existing content → Knoserve format)
- [ ] MCP server for agent-side discovery and consumption
- [ ] Knoserve registry (directory of sites serving the format)
- [ ] Nginx/Apache/Vercel/Netlify reference implementations
- [ ] Claude /skill for producing Knoserve documents
- [ ] WordPress/Ghost/Hugo plugins

## Who Is This For?

- **Documentation sites** — Serve structured docs to AI coding assistants
- **Educational platforms** — Serve curriculum to both human and AI learners
- **API providers** — Serve usage knowledge alongside your API reference
- **Content creators** — Control how AI systems understand your work
- **Anyone tired of AI crawlers** — Offer them something better than raw HTML

## Contributing

We welcome contributions. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Priority areas:
- Additional WAF/edge implementations (Nginx, Vercel, Netlify, AWS CloudFront)
- Format spec feedback and proposals
- Example documents across different content domains
- Generator tools for popular CMS platforms

## About

Knoserve is created and maintained by [Layman Innovations LLC](https://laymaninnovations.com), a company building infrastructure for how humans and machines co-learn.

The format emerged from the [Happy-LLM Enrichment Project](https://github.com/sj-laymaninnovations/happy-llm) — an effort to build the best free AI education curriculum by aggregating and cross-referencing the world's best learning resources. We realized the agent-optimized content format we built for that project was the actual product.

---

<div align="center">
<strong>Stop blocking AI. Start serving them better.</strong>
<br><br>
⭐ Star this repo if you want a better web for AI agents.
</div>
