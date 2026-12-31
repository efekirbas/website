import { NextRequest } from "next/server";

const HTML_BODY = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>418 I'm a teapot | efek.me</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: #171717;
      color: #fafafa;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    }
    .card {
      width: 100%;
      max-width: 460px;
      padding: 40px 28px;
      border-radius: 12px;
      border: 1px solid #2e2e2e;
      background: #1c1c1c;
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 6px;
      border: 1px solid #2e2e2e;
      background: #2b2b2b;
      color: #b3b3b3;
      font: 600 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: 0.06em;
    }
    h1 {
      margin-top: 14px;
      font: 700 56px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: -0.03em;
    }
    h2 {
      margin-top: 10px;
      font-size: 20px;
      font-weight: 600;
    }
    p {
      margin-top: 10px;
      color: #b3b3b3;
      font-size: 14px;
      line-height: 1.6;
    }
    code {
      display: inline-block;
      margin-top: 16px;
      padding: 4px 10px;
      border-radius: 6px;
      background: #262626;
      color: #f59e0b;
      font: 500 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    a {
      display: inline-block;
      margin-top: 22px;
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid #2e2e2e;
      color: #fafafa;
      text-decoration: none;
      font-size: 14px;
      transition: background-color 0.2s;
    }
    a:hover { background: #262626; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">RFC 2324 · HTCPCP</span>
    <h1>418</h1>
    <h2>I'm a teapot</h2>
    <p>This server refuses to brew coffee — it only serves CVEs and security writeups.</p>
    <div><code>efek{h77p_418_t34p0t_r3c0n}</code></div>
    <a href="/">Back to Home</a>
  </main>
</body>
</html>`;

export async function GET(request: NextRequest) {
  const accept = request.headers.get("accept") ?? "";
  const wantsHtml =
    accept.includes("text/html") && !accept.includes("application/json");

  if (wantsHtml) {
    return new Response(HTML_BODY, {
      status: 418,
      statusText: "I'm a teapot",
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        Vary: "Accept",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  return new Response(
    JSON.stringify(
      {
        status: 418,
        error: "I'm a teapot",
        rfc: "RFC 2324",
        message:
          "This server refuses to brew coffee — it only serves CVEs and security writeups.",
        flag: "efek{h77p_418_t34p0t_r3c0n}",
      },
      null,
      2,
    ),
    {
      status: 418,
      statusText: "I'm a teapot",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        Vary: "Accept",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
