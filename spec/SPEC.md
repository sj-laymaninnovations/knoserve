# Knoserve Format Specification v0.1 (Draft)

## Status: Draft
## Last Updated: 2026-03-16
## Author: Layman Innovations LLC

---

## 1. Overview

The Knoserve format defines a structured Markdown document with YAML frontmatter designed for consumption by AI agents, RAG pipelines, and knowledge indexers. It is human-readable but machine-optimized.

A Knoserve document represents a **knowledge unit** — a self-contained body of knowledge about a topic, with explicit metadata, concept structure, dependency relationships, and optional skill definitions.

## 2. File Format

- **Extension**: `.md`
- **Encoding**: UTF-8
- **Structure**: YAML frontmatter + Markdown body
- **Location convention**: `/knoserve/` directory relative to site root

## 3. YAML Frontmatter (Required)

Every Knoserve document MUST begin with YAML frontmatter delimited by `---`:

```yaml
---
knoserve: v0.1                          # REQUIRED. Format version.
title: "Human-readable title"           # REQUIRED. Document title.
topic_id: unique-topic-identifier       # REQUIRED. URL-safe unique ID.
updated: 2026-03-16                     # REQUIRED. ISO 8601 date.
human_url: https://example.com/page     # RECOMMENDED. URL of the human-facing version.
license: MIT                            # RECOMMENDED. SPDX license identifier.
language: en                            # RECOMMENDED. ISO 639-1 language code.
author: "Organization or person"        # RECOMMENDED. Content author.
concepts:                               # RECOMMENDED. List of concept IDs in this document.
  - concept-id-one
  - concept-id-two
prerequisites:                          # OPTIONAL. Concept IDs from other documents needed first.
  - external-concept-id
tags:                                   # OPTIONAL. Freeform tags for discovery.
  - machine-learning
  - transformers
---
```

### Required Fields

| Field | Type | Description |
|---|---|---|
| `knoserve` | string | Format version. Currently `v0.1`. |
| `title` | string | Human-readable title of the knowledge unit. |
| `topic_id` | string | Unique identifier. URL-safe (lowercase, hyphens, no spaces). |
| `updated` | date | Last modification date in ISO 8601 format. |

### Recommended Fields

| Field | Type | Description |
|---|---|---|
| `human_url` | URL | Where humans should go for the rich version. |
| `license` | string | SPDX license identifier for the content. |
| `language` | string | ISO 639-1 language code. |
| `author` | string | Content creator or organization. |
| `concepts` | list[string] | Concept IDs defined in this document. |
| `prerequisites` | list[string] | Concept IDs needed before this document. |

### Optional Fields

| Field | Type | Description |
|---|---|---|
| `tags` | list[string] | Freeform discovery tags. |
| `difficulty_range` | string | e.g., "beginner-intermediate" |
| `estimated_tokens` | integer | Approximate token count for context window planning. |
| `parent_series` | string | If part of a series, the series identifier. |
| `next` | string | topic_id of the next document in sequence. |
| `previous` | string | topic_id of the previous document in sequence. |

## 4. Document Body Structure

### 4.1 Meta Section (Recommended)

An optional `## Meta` section providing structured metadata as a bulleted list or key-value pairs. Useful for information that doesn't fit neatly in frontmatter.

### 4.2 Concept Graph (Recommended)

A `## Concept Graph` section showing dependency relationships between concepts in this document. Expressed as ASCII art, Mermaid syntax, or a structured list.

```markdown
## Concept Graph

concept_a
    └─→ concept_b
            ├─→ concept_c
            └─→ concept_d
```

### 4.3 Cross-Reference Index (Optional)

A `## Cross-Reference Index` section providing a table mapping concepts to external resources (videos, papers, courses, tools).

### 4.4 Concepts (Required)

The core content. Each concept is a `### ` heading with a consistent internal structure:

```markdown
### Concept Title

**concept_id**: unique-concept-id
**difficulty**: beginner | intermediate | advanced
**prerequisites**: [list, of, concept_ids]
**teaches**: One-sentence summary of what this concept covers.

#### Core Knowledge
[Prose explanation of the concept. Written for clarity and information density.
Optimized for agent ingestion — no filler, no rhetorical questions, no narrative padding.]

#### Formal Definition
[Mathematical notation, formal grammar, or precise technical definition. Optional but
recommended for technical content.]

#### Implementation
[Code example if applicable. Minimal, runnable, well-commented.]

#### References
[Links to external resources — papers, videos, documentation.]

#### Agent Skill Relevance
[What an agent CAN DO after understanding this concept. Described in terms of
capabilities enabled, not just knowledge acquired.]
```

#### Concept Entry Required Fields

| Field | Required | Description |
|---|---|---|
| `concept_id` | Yes | Unique within document. URL-safe. |
| `difficulty` | Yes | One of: `beginner`, `intermediate`, `advanced`. |
| Core Knowledge section | Yes | Prose explanation. |

#### Concept Entry Recommended Fields

| Field | Required | Description |
|---|---|---|
| `prerequisites` | Recommended | Concept IDs needed first. |
| `teaches` | Recommended | One-sentence summary. |
| Formal Definition | Recommended | For technical/mathematical content. |
| Implementation | Recommended | For content with code examples. |
| References | Recommended | External links. |
| Agent Skill Relevance | Optional | Capability description. |

### 4.5 Summary Section (Recommended)

A `## Summary` section providing a condensed overview of all concepts. Useful for agents deciding whether to ingest the full document.

### 4.6 Agent Capability Definitions (Optional)

A `## Agent Capabilities` section defining, in structured YAML, what skills an agent acquires from this document:

```yaml
skill_id: descriptive-skill-name
version: 0.1
capabilities:
  - capability_name:
      description: "What the agent can do"
      depth: conceptual | implementation | full
prerequisites:
  - skill-ids-needed
unlocks:
  - skill-ids-enabled
```

## 5. Writing Guidelines

### For Agent Consumption

- **Be information-dense.** No filler paragraphs, no rhetorical engagement ("Have you ever wondered..."), no narrative padding.
- **Lead with the concept.** State what something IS before explaining why it matters.
- **Use precise language.** Prefer "computes a weighted sum" over "figures out what's important."
- **Include runnable code.** Agents can execute or analyze code — give them working examples.
- **State prerequisites explicitly.** Don't assume shared context — declare it.
- **Define terms on first use.** Don't rely on the agent having ingested other documents.

### For Chunking Compatibility

- **Each concept entry should be self-contained enough to be useful as a standalone chunk** while still benefiting from the full document context.
- **Use the concept_id consistently** — it's the key for cross-document linking.
- **Keep concept entries between 200-800 words.** Short enough to fit in RAG chunks, long enough to be substantive.

## 6. Discovery

### Well-Known Path

Sites serving Knoserve documents SHOULD make them discoverable at:

```
https://yoursite.com/knoserve/
```

A directory listing or index document at this path allows agents to discover available knowledge units.

### Knoserve Index File (Optional)

Sites MAY provide a `knoserve.json` at their root:

```json
{
  "knoserve": "v0.1",
  "site": "yoursite.com",
  "documents": [
    {
      "topic_id": "transformer-attention",
      "path": "/knoserve/transformer-attention.md",
      "updated": "2026-03-16",
      "concepts": ["attention-mechanism", "self-attention"]
    }
  ]
}
```

This enables agents to discover all available Knoserve content without crawling.

### robots.txt Integration

Sites can signal Knoserve support in robots.txt:

```
# Knoserve-enabled: agent-optimized content available
# See: https://yoursite.com/knoserve/
User-agent: *
Allow: /knoserve/
```

## 7. Versioning

The `knoserve` field in frontmatter indicates the spec version. Agents SHOULD check this field and handle unknown versions gracefully. The spec follows semantic versioning: breaking changes increment the major version.

## 8. Extensibility

The format is intentionally extensible. Additional YAML frontmatter fields, additional concept entry sections, and additional document sections are all permitted. Agents SHOULD ignore fields they don't recognize rather than failing.

## 9. Relationship to Existing Standards

| Standard | Relationship |
|---|---|
| Markdown | Knoserve IS Markdown with conventions. Any Markdown renderer can display it. |
| YAML | Frontmatter uses standard YAML. |
| JSON-LD / Schema.org | Complementary. Knoserve focuses on content structure; Schema.org on page metadata. Sites can use both. |
| robots.txt | Complementary. Knoserve provides what to serve; robots.txt controls who can access what. |
| RSS / Atom | Conceptually similar (structured content feeds). Knoserve is per-topic knowledge, not chronological updates. |
| llms.txt | Complementary. llms.txt provides site-level context; Knoserve provides page-level structured knowledge. |

---

## Changelog

### v0.1 (2026-03-16)
- Initial draft specification
- Core format definition
- Discovery mechanisms
- Writing guidelines
