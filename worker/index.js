/**
 * Knoserve Cloudflare Worker — Reference Implementation
 * 
 * Detects AI agent User-Agents at the edge and serves
 * agent-optimized Knoserve documents instead of raw HTML.
 * 
 * Human visitors see your normal site. Agents get structured knowledge.
 * 
 * Setup:
 *   1. Copy wrangler.example.toml to wrangler.toml
 *   2. Configure your zone and route
 *   3. Place Knoserve docs in /knoserve/ on your origin
 *   4. Deploy with `wrangler deploy`
 * 
 * @license MIT
 * @version 0.1.0
 */

// Known AI crawler User-Agent patterns
// Updated: 2026-03-16
// Sources: robots.txt documentation from major AI providers
const AI_AGENT_PATTERNS = [
  // Major AI crawlers
  /claudebot/i,
  /anthropic-ai/i,
  /gptbot/i,
  /chatgpt-user/i,
  /google-extended/i,
  /googleother/i,
  /google-cloudsearchbot/i,
  /perplexitybot/i,
  /cohere-ai/i,
  /ai2bot/i,
  /bytespider/i,
  /ccbot/i,
  /meta-externalagent/i,
  /facebookbot/i,
  /amazonbot/i,
  /applebot/i,
  /youbot/i,
  /diffbot/i,
  /friendlycrawler/i,
  /omgili/i,

  // Research / open source crawlers
  /commoncrawl/i,
  /datasette/i,
  /scrapy/i,

  // Agent frameworks (when tools identify themselves)
  /langchain/i,
  /llamaindex/i,
  /autogpt/i,
  /babyagi/i,

  // Generic AI indicators
  /ai-agent/i,
  /knoserve-client/i,
];

// Optional: Accept header check for Knoserve content negotiation
const KNOSERVE_ACCEPT = 'application/vnd.knoserve+md';

/**
 * Check if a request comes from an AI agent
 */
function isAIAgent(request) {
  const ua = request.headers.get('User-Agent') || '';
  
  // Check for explicit Knoserve content negotiation
  const accept = request.headers.get('Accept') || '';
  if (accept.includes(KNOSERVE_ACCEPT)) {
    return true;
  }

  // Check for Knoserve-Request header (agents can explicitly request the format)
  if (request.headers.get('X-Knoserve-Request') === 'true') {
    return true;
  }

  // Check User-Agent against known patterns
  return AI_AGENT_PATTERNS.some(pattern => pattern.test(ua));
}

/**
 * Map a request URL to its Knoserve document path
 * 
 * Strategy: look for a matching file in /knoserve/ directory
 * 
 * Examples:
 *   /blog/transformer-attention  →  /knoserve/blog/transformer-attention.md
 *   /docs/api/authentication     →  /knoserve/docs/api/authentication.md
 *   /                            →  /knoserve/index.md
 */
function getKnoservePath(url) {
  let path = new URL(url).pathname;
  
  // Strip trailing slash
  path = path.replace(/\/$/, '') || '/index';
  
  // Strip leading slash and common file extensions
  path = path.replace(/^\//, '').replace(/\.(html|htm|php|asp)$/, '');
  
  // Don't redirect requests already going to /knoserve/
  if (path.startsWith('knoserve/')) {
    return null; // Already requesting Knoserve content directly
  }
  
  return `/knoserve/${path}.md`;
}

/**
 * Main request handler
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Pass through requests for static assets
    const staticExtensions = /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|mp4|webm|pdf|zip)$/i;
    if (staticExtensions.test(url.pathname)) {
      return fetch(request);
    }

    // Pass through requests already targeting /knoserve/ path
    if (url.pathname.startsWith('/knoserve/')) {
      const response = await fetch(request);
      // Add Knoserve headers to direct requests
      const newResponse = new Response(response.body, response);
      newResponse.headers.set('X-Knoserve-Version', 'v0.1');
      newResponse.headers.set('Content-Type', 'text/markdown; charset=utf-8');
      return newResponse;
    }

    // Check if this is an AI agent
    if (!isAIAgent(request)) {
      // Human visitor — pass through to origin unchanged
      return fetch(request);
    }

    // AI agent detected — try to serve Knoserve document
    const knoservePath = getKnoservePath(url.href);
    
    if (!knoservePath) {
      return fetch(request);
    }

    // Try to fetch the Knoserve document from origin
    const knoserveUrl = new URL(knoservePath, url.origin);
    const knoserveRequest = new Request(knoserveUrl.href, {
      method: 'GET',
      headers: request.headers,
    });

    const knoserveResponse = await fetch(knoserveRequest);

    if (knoserveResponse.ok) {
      // Knoserve document found — serve it
      const response = new Response(knoserveResponse.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'X-Knoserve-Version': 'v0.1',
          'X-Knoserve-Human-URL': url.href,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=3600, s-maxage=86400',
          'Vary': 'User-Agent, Accept',
        },
      });
      return response;
    }

    // No Knoserve document for this path — fall through to normal HTML
    // Optionally add a header telling the agent no Knoserve content exists
    const fallbackResponse = await fetch(request);
    const newResponse = new Response(fallbackResponse.body, fallbackResponse);
    newResponse.headers.set('X-Knoserve-Available', 'false');
    return newResponse;
  },
};
