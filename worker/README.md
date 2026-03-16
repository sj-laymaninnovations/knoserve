# Knoserve Cloudflare Worker

Reference implementation for serving Knoserve documents at the edge.

## What It Does

When an AI crawler (GPTBot, ClaudeBot, PerplexityBot, etc.) requests a page on your site, this worker intercepts the request and serves a structured Knoserve document instead of your normal HTML page. Human visitors are unaffected.

## Setup

### Prerequisites

- A Cloudflare account with your domain configured
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed
- Knoserve documents in a `/knoserve/` directory on your origin server

### Deploy

```bash
# Copy and configure
cp wrangler.example.toml wrangler.toml
# Edit wrangler.toml with your domain

# Deploy
wrangler deploy
```

### Test

```bash
# Should return your normal HTML
curl https://yourdomain.com/blog/my-post

# Should return the Knoserve document
curl -H "User-Agent: ClaudeBot/1.0" https://yourdomain.com/blog/my-post

# Explicit Knoserve request (any User-Agent)
curl -H "X-Knoserve-Request: true" https://yourdomain.com/blog/my-post
```

## How It Routes

| Request Path | Knoserve Document Path |
|---|---|
| `/blog/transformers` | `/knoserve/blog/transformers.md` |
| `/docs/api/auth` | `/knoserve/docs/api/auth.md` |
| `/` | `/knoserve/index.md` |

If no Knoserve document exists for a path, the worker falls through to your normal HTML.

## Agent Detection

The worker detects AI agents via:

1. **User-Agent matching** against known AI crawler patterns
2. **Accept header** containing `application/vnd.knoserve+md`
3. **X-Knoserve-Request header** set to `true`

Methods 2 and 3 allow any client to explicitly request Knoserve content regardless of User-Agent.

## Response Headers

| Header | Value | Description |
|---|---|---|
| `X-Knoserve-Version` | `v0.1` | Knoserve spec version |
| `X-Knoserve-Human-URL` | Original URL | Where humans should go |
| `X-Knoserve-Available` | `false` | Added when no Knoserve doc exists |
| `Content-Type` | `text/markdown` | Always markdown for Knoserve responses |

## Other Platforms

This is the Cloudflare reference implementation. Community implementations for other platforms are welcome:

- Nginx (via `map` + `if` directives)
- Vercel (via `middleware.ts`)
- Netlify (via `_redirects` or edge functions)
- AWS CloudFront (via Lambda@Edge)
- Caddy (via `route` + `header` matchers)
- Apache (via `mod_rewrite` rules)
