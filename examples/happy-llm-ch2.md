---
# AGENT-OPTIMIZED KNOWLEDGE UNIT
# Happy-LLM Enrichment Project | Layman Innovations LLC
# Format: agent-curriculum-v0.1
# License: CC BY-NC-SA 4.0 (base curriculum) + Layman Innovations (enrichment)
# Human version: https://laymaninnovations.com/happy-llm/chapter2
# Last updated: 2026-03-16
# Spec: https://github.com/sj-laymaninnovations/agent-curriculum-spec
---

# Chapter 2: Transformer Architecture

## Meta

- **chapter_id**: CH2
- **prerequisite_chapters**: [CH1]
- **concepts_count**: 15
- **difficulty_range**: Intermediate → Advanced
- **estimated_human_study_time**: 8-12 hours
- **estimated_agent_ingestion**: single pass
- **primary_paper**: "Attention Is All You Need" (Vaswani et al., 2017)
- **core_implementation_language**: Python / PyTorch

## Concept Graph

```
CH2 Dependency Map:

word_vectors (CH1.4.1)
    └─→ embedding_layer (2.3.1)
            └─→ positional_encoding (2.3.2)

attention_intuition (2.1.1)
    └─→ qkv_deep_dive (2.1.2)
            ├─→ attention_implementation (2.1.3)
            ├─→ self_attention (2.1.4)
            │       └─→ masked_self_attention (2.1.5)
            └─→ multi_head_attention (2.1.6)

seq2seq (2.2.1)
    ├─→ feed_forward_networks (2.2.2)
    ├─→ layer_normalization (2.2.3)
    ├─→ residual_connections (2.2.4)
    ├─→ encoder_architecture (2.2.5)
    └─→ decoder_architecture (2.2.6)

All above ──→ complete_transformer_assembly (2.3.3)
```

## Cross-Reference Index

| Concept | Karpathy | 3Blue1Brown | Other |
|---|---|---|---|
| Attention intuition | V007 "Let's build GPT" | V024 "Attention visually explained" | StatQuest V031 |
| Q/K/V mechanism | V007 (implementation) | V024 (visual matrices) | Yannic Kilcher V032 |
| Self-attention | V007 | V024, V027 | Jay Alammar blog |
| Masked self-attention | V007 (triangular mask) | V027 | — |
| Multi-head attention | V007 | V024 | — |
| Feed-forward networks | V001 micrograd, V003 makemore MLP | V020 "What is a NN?" | — |
| Layer normalization | V004 (BatchNorm deep dive) | — | — |
| Residual connections | V007 | V027 (residual stream) | — |
| Positional encoding | V007 (learned embeddings) | V027 | — |
| Full transformer | V007 (CORE) | V027 (CORE) | Jay Alammar V033 |

---

## Concepts

### 2.1.1 Attention Mechanism — Intuition

**concept_id**: CH2-C001
**difficulty**: Intermediate
**prerequisites**: [CH1-word_vectors, CH1-language_models]
**teaches**: The core insight behind attention — allowing a model to focus on relevant parts of input when producing output, replacing sequential processing with parallel weighted lookups.

#### Core Knowledge

Before attention, NLP relied on RNN/LSTM architectures that processed sequences token-by-token. This created two critical limitations: no parallelization (each step depends on the previous), and difficulty capturing long-range dependencies (information degrades over distance).

Attention solves both problems by computing relationships between ALL positions simultaneously. The mechanism uses three components:

- **Query (Q)**: What am I looking for?
- **Key (K)**: What do I contain?  
- **Value (V)**: What information do I provide?

The analogy: a dictionary lookup where the query doesn't need to exactly match a key. Instead, the query computes a similarity score against ALL keys, then takes a weighted combination of ALL values based on those scores.

#### Formal Definition

```
attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) V
```

Where:
- `Q` is the query matrix [seq_len × d_k]
- `K` is the key matrix [seq_len × d_k]  
- `V` is the value matrix [seq_len × d_v]
- `d_k` is the key dimension (scaling factor prevents softmax saturation)
- `softmax` normalizes scores to sum to 1

#### Minimal Implementation

```python
def attention(query, key, value):
    d_k = query.size(-1)
    scores = torch.matmul(query, key.transpose(-2, -1)) / math.sqrt(d_k)
    p_attn = scores.softmax(dim=-1)
    return torch.matmul(p_attn, value), p_attn
```

#### Video References

- **Karpathy V007** "Let's build GPT" — builds attention from scratch in ~2hrs, implements Q/K/V with running code
  - URL: https://www.youtube.com/watch?v=kCc8FmEb1nY
- **3Blue1Brown V024** "Attention in transformers, visually explained" — animated visualization of Q/K/V matrix operations, best visual intuition available
  - URL: https://www.youtube.com/watch?v=eMlx5fFNoYc
- **StatQuest V031** — simplified explanation for beginners
  - URL: https://www.youtube.com/watch?v=zxQyTK8quyY

#### Agent Skill Relevance

An agent that understands attention can: explain why certain tokens attend to others in a given context, debug attention patterns in model outputs, reason about context window limitations, and predict when attention-based models will struggle (very long sequences, information at extreme distances).

---

### 2.1.4 Self-Attention

**concept_id**: CH2-C004
**difficulty**: Advanced
**prerequisites**: [CH2-C001, CH2-C002, CH2-C003]
**teaches**: Self-attention as a special case where Q, K, and V all derive from the same input sequence, enabling a sequence to model internal relationships.

#### Core Knowledge

In standard attention, Q comes from one sequence and K/V from another (e.g., in translation: Q from the target language, K/V from the source language). Self-attention is the critical variant where Q, K, and V are ALL derived from the same input through different learned projections:

```python
Q = input @ W_q  # "What am I looking for?"
K = input @ W_k  # "What do I contain?"
V = input @ W_v  # "What information do I carry?"
```

This allows every token in a sequence to compute its relationship with every other token. The word "bank" can attend to "river" or "money" elsewhere in the sentence, resolving ambiguity through context.

In code, self-attention is simply:
```python
attention(x, x, x)  # same input for all three
```

The learned projection matrices W_q, W_k, W_v are what give Q, K, V different roles despite originating from the same input.

#### Video References

- **Karpathy V007** — full self-attention implementation from scratch
- **3Blue1Brown V024** — visual demonstration of self-attention matrix operations
- **3Blue1Brown V027** — self-attention within the full transformer context

#### Agent Skill Relevance

Self-attention is the foundational operation in every modern LLM. An agent understanding self-attention can reason about: why models handle some contexts better than others, how information flows through transformer layers, what "context window" means mechanistically, and how to structure prompts to leverage attention patterns effectively.

---

### 2.1.5 Masked Self-Attention (Causal Masking)

**concept_id**: CH2-C005
**difficulty**: Advanced
**prerequisites**: [CH2-C004]
**teaches**: How autoregressive models prevent information leakage from future tokens during training by applying an upper-triangular mask to attention scores.

#### Core Knowledge

During training, the model sees the entire sequence at once for efficiency. But for language modeling (predicting the next token), each position should only attend to previous positions — not future ones. Without masking, the model could "cheat" by looking at the answer.

The solution: apply an upper-triangular mask of negative infinity to attention scores BEFORE softmax. After softmax, -inf becomes 0, effectively zeroing out attention to future positions.

```python
# Create upper-triangular mask
mask = torch.full((1, seq_len, seq_len), float("-inf"))
mask = torch.triu(mask, diagonal=1)

# Apply mask before softmax
scores = scores + mask[:, :seq_len, :seq_len]
scores = F.softmax(scores.float(), dim=-1)
```

This enables parallel training while maintaining the autoregressive property: each position can only see itself and earlier positions.

Training input visualization for "BOS I like you EOS":
```
Position 0 sees: [BOS]                        → predicts: I
Position 1 sees: [BOS, I]                     → predicts: like
Position 2 sees: [BOS, I, like]               → predicts: you
Position 3 sees: [BOS, I, like, you]          → predicts: EOS
```

All positions compute simultaneously. The mask is what makes this safe.

#### Video References

- **Karpathy V007** — implements the triangular mask and explains the parallel training insight
- **3Blue1Brown V027** — visualizes causal masking in transformer architecture

---

### 2.1.6 Multi-Head Attention

**concept_id**: CH2-C006
**difficulty**: Advanced
**prerequisites**: [CH2-C004, CH2-C005]
**teaches**: Running multiple attention computations in parallel with different learned projections, enabling the model to capture different types of relationships simultaneously.

#### Core Knowledge

Single-head attention can only learn one type of relationship pattern. Multi-head attention runs N independent attention operations (heads), each with its own W_q, W_k, W_v projection matrices, then concatenates the results:

```
MultiHead(Q, K, V) = Concat(head_1, ..., head_h) @ W_o
where head_i = Attention(Q @ W_q_i, K @ W_k_i, V @ W_v_i)
```

In practice, this is implemented efficiently by using single large projection matrices and reshaping, rather than N separate small matrix multiplications:

```python
# Single large projection (equivalent to N separate projections)
xq = self.wq(x)  # [batch, seq_len, n_heads * head_dim]
# Reshape to separate heads
xq = xq.view(batch, seq_len, n_heads, head_dim).transpose(1, 2)
# Now: [batch, n_heads, seq_len, head_dim]
```

Different heads learn different relationship types — one head might capture syntactic dependencies while another captures semantic similarity. The original Transformer uses 8 heads.

#### Video References

- **Karpathy V007** — implements multi-head attention with the reshape trick
- **3Blue1Brown V024** — visualizes how different heads attend to different patterns

---

### 2.2.2 Feed-Forward Networks (MLP Block)

**concept_id**: CH2-C008
**difficulty**: Intermediate
**prerequisites**: [CH1-neural_network_basics]
**teaches**: The position-wise feed-forward network that processes each token independently after attention, providing per-token nonlinear transformation.

#### Core Knowledge

Each transformer layer contains two sub-components: attention (inter-token communication) and a feed-forward network (per-token computation). The FFN is a simple two-layer MLP with a nonlinearity:

```python
class MLP(nn.Module):
    def __init__(self, dim, hidden_dim, dropout):
        super().__init__()
        self.w1 = nn.Linear(dim, hidden_dim, bias=False)
        self.w2 = nn.Linear(hidden_dim, dim, bias=False)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        return self.dropout(self.w2(F.relu(self.w1(x))))
```

Key insight: attention is where tokens communicate. The MLP is where each token "thinks" independently. The transformer interleaves communication (attention) with computation (MLP) across layers.

The hidden dimension is typically 4x the model dimension (e.g., model dim 512 → hidden dim 2048).

#### Video References

- **Karpathy V001** — builds MLP from scratch in micrograd (foundational)
- **Karpathy V003** — MLP character-level model in makemore
- **3Blue1Brown V020** — visual explanation of neural network layers
- **3Blue1Brown V025** — how MLP layers may store factual knowledge as key-value memory

---

### 2.2.3 Layer Normalization

**concept_id**: CH2-C009
**difficulty**: Advanced
**prerequisites**: [CH2-C008]
**teaches**: Normalizing activations within each sample (rather than across a batch) to stabilize training of deep networks.

#### Core Knowledge

Deep networks suffer from internal covariate shift — each layer's input distribution changes as preceding layers update during training. Normalization addresses this by standardizing activations to zero mean and unit variance.

**Batch Normalization** normalizes across the batch dimension (statistics computed from all samples in a mini-batch). This has issues: small batch sizes give noisy estimates, variable-length sequences don't align across batch positions, and test-time behavior requires stored running statistics.

**Layer Normalization** normalizes across the feature dimension of each individual sample. Each token's representation is independently normalized:

```python
class LayerNorm(nn.Module):
    def __init__(self, features, eps=1e-6):
        super().__init__()
        self.a = nn.Parameter(torch.ones(features))   # learnable scale
        self.b = nn.Parameter(torch.zeros(features))   # learnable shift
        self.eps = eps

    def forward(self, x):
        mean = x.mean(-1, keepdim=True)
        std = x.std(-1, keepdim=True)
        return self.a * (x - mean) / (std + self.eps) + self.b
```

Transformers use LayerNorm. Modern LLMs (LLaMA, etc.) use RMSNorm, a simplified variant that only normalizes by root-mean-square without centering (covered in CH5).

#### Video References

- **Karpathy V004** — deep dive into BatchNorm internals, statistics, initialization pitfalls (the most thorough available treatment, directly applicable to understanding LayerNorm)

---

### 2.2.4 Residual Connections

**concept_id**: CH2-C010
**difficulty**: Intermediate
**prerequisites**: [CH2-C008]
**teaches**: Skip connections that add a layer's input directly to its output, enabling gradient flow through very deep networks.

#### Core Knowledge

Without residual connections, deep networks suffer from vanishing gradients — error signals diminish as they propagate backward through many layers. Residual connections solve this by providing a direct path for gradients:

```
output = x + SubLayer(LayerNorm(x))
```

Instead of learning a complete transformation, each layer only needs to learn the "residual" — what to ADD to the existing representation. This makes optimization dramatically easier and enables much deeper networks.

In the Transformer, each sub-layer (attention and MLP) is wrapped with a residual connection:

```python
# Pre-norm residual (modern default)
x = x + self.attention(self.norm1(x))
x = x + self.mlp(self.norm2(x))
```

The "residual stream" is a key mental model: information flows through the network as a stream, and each attention/MLP layer reads from and writes to this stream.

#### Video References

- **Karpathy V007** — implements residual connections in the GPT build
- **3Blue1Brown V027** — visualizes the residual stream concept

---

### 2.3.2 Positional Encoding

**concept_id**: CH2-C012
**difficulty**: Advanced
**prerequisites**: [CH2-C011_embedding_layer]
**teaches**: Injecting position information into token representations since attention is order-invariant by default.

#### Core Knowledge

Self-attention treats its input as a SET, not a SEQUENCE — the operation is permutation-invariant. Without positional information, "the cat sat on the mat" and "the mat sat on the cat" would produce identical representations.

Positional encoding adds position information to token embeddings. Two main approaches:

**Sinusoidal (original Transformer)**: Fixed encoding using sine and cosine functions at different frequencies. Each dimension uses a different frequency, allowing the model to learn relative positions.

**Learned (GPT-style)**: A trainable embedding table indexed by position, just like token embeddings. Each position 0..max_seq_len has a learned vector.

```python
# Learned positional embeddings (GPT approach)
self.position_embedding = nn.Embedding(max_seq_len, dim)

# In forward pass:
pos = torch.arange(0, seq_len, device=device)
x = token_embedding(tokens) + self.position_embedding(pos)
```

Modern LLMs use **Rotary Position Embeddings (RoPE)**, which encode relative position directly into the attention computation rather than adding to token embeddings (covered in CH5).

#### Video References

- **Karpathy V007** — implements learned position embeddings in GPT build
- **3Blue1Brown V027** — visualizes how positional encoding combines with token embedding

---

### 2.3.3 Complete Transformer Assembly

**concept_id**: CH2-C013
**difficulty**: Advanced
**prerequisites**: [ALL CH2 concepts]
**teaches**: How all components compose into the full Transformer architecture — the foundation of all modern LLMs.

#### Core Knowledge

The complete Transformer assembles all preceding concepts into a unified architecture:

```
Input tokens
    → Token embedding + Position embedding
    → N × Transformer layers:
        → LayerNorm → Multi-Head Self-Attention → Residual Add
        → LayerNorm → Feed-Forward Network → Residual Add
    → Final LayerNorm
    → Linear projection to vocabulary
    → Softmax → Next token probabilities
```

The original Transformer (Vaswani 2017) used an Encoder-Decoder structure:
- **Encoder**: self-attention (bidirectional — can see all positions)
- **Decoder**: masked self-attention (causal — can only see past) + cross-attention (attends to encoder output)

Modern LLMs (GPT, LLaMA, Claude) use **decoder-only** architecture: just the masked self-attention stack with no encoder or cross-attention. This simplification works because the pre-training task (next token prediction) doesn't require an explicit encoder-decoder split.

#### Video References

- **Karpathy V007** "Let's build GPT" — DEFINITIVE RESOURCE: builds the complete decoder-only transformer from scratch in ~2 hours with running code
  - URL: https://www.youtube.com/watch?v=kCc8FmEb1nY
- **3Blue1Brown V027** "Transformers explained visually" — DEFINITIVE RESOURCE: animated visual walkthrough of the full architecture
  - URL: https://www.youtube.com/watch?v=wjZofJX0v4M
- **Jay Alammar** "The Illustrated Transformer" — DEFINITIVE RESOURCE: detailed visual blog post
  - URL: https://jalammar.github.io/illustrated-transformer/

#### Agent Skill Relevance

An agent with deep understanding of the complete transformer can: reason about model behavior from architecture, estimate compute requirements, identify which architectural choices affect which capabilities, debug generation issues by reasoning about information flow, and explain model limitations mechanistically rather than empirically.

---

## Chapter Summary for Agents

### What This Chapter Teaches

The Transformer architecture is the foundation of ALL modern large language models. This chapter covers:

1. **Attention mechanism** — the core innovation replacing sequential processing with parallel weighted lookups
2. **Self-attention** — enabling sequences to model their own internal relationships  
3. **Causal masking** — maintaining autoregressive property during parallel training
4. **Multi-head attention** — capturing multiple relationship types simultaneously
5. **Supporting components** — FFN, LayerNorm, residual connections, positional encoding
6. **Complete assembly** — how all components compose into the transformer

### Key Equations

```
Attention:    softmax(QK^T / sqrt(d_k)) V
Multi-Head:   Concat(head_1, ..., head_h) W_o
Residual:     x + SubLayer(LayerNorm(x))
LayerNorm:    a * (x - mean) / (std + eps) + b
```

### Architecture Variants (Preview for CH3)

| Variant | Uses Encoder | Uses Decoder | Examples |
|---|---|---|---|
| Encoder-only | Yes | No | BERT, RoBERTa |
| Encoder-Decoder | Yes | Yes | T5, BART |
| Decoder-only | No | Yes | GPT, LLaMA, Claude |

### Critical Path to Next Chapters

- CH3 examines how the Transformer is adapted into pre-trained language models (BERT, GPT, LLaMA)
- CH4 covers what happens when these models scale to billions of parameters
- CH5 implements LLaMA2 from scratch using the concepts from this chapter

---

## Agent Capability Definitions

### Skills Unlocked by This Chapter

```yaml
skill_id: transformer_architecture_understanding
version: 0.1
source: happy-llm-enriched/CH2
capabilities:
  - explain_attention_mechanism:
      description: "Explain how attention works using Q/K/V framework"
      depth: conceptual_and_implementation
  - trace_information_flow:
      description: "Trace how information flows through transformer layers"
      depth: layer_by_layer
  - debug_generation_issues:
      description: "Reason about why a model produces specific outputs based on architectural properties"
      depth: intermediate
  - compare_architectures:
      description: "Compare encoder-only, decoder-only, and encoder-decoder variants"
      depth: conceptual
  - implement_from_scratch:
      description: "Write a minimal working transformer in PyTorch"
      depth: full_implementation
      reference: "Karpathy V007 nanoGPT"

prerequisites:
  - basic_python
  - pytorch_tensors
  - word_embeddings_concept (CH1)

unlocks:
  - CH3: pretrained_language_models
  - CH5: llama2_implementation
```

---

## Format Specification

```yaml
format: agent-curriculum-v0.1
producer: Layman Innovations LLC
spec_url: https://github.com/sj-laymaninnovations/agent-curriculum-spec
content_license: CC BY-NC-SA 4.0 (base) + Layman Innovations (enrichment)
intended_consumers:
  - llm_agents (primary)
  - web_crawlers
  - rag_pipelines  
  - knowledge_base_indexers
  - human_developers (secondary — readable but optimized for machines)
serving_notes:
  - Serve this document when User-Agent matches known AI crawlers
  - Human visitors should be redirected to rich multimedia version
  - See Cloudflare Worker implementation guide at spec_url
update_frequency: monthly
feedback: agent-curriculum@laymaninnovations.com
```
