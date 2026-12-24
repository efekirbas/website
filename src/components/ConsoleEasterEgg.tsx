"use client";

import { useEffect } from "react";

let hasPrintedBanner = false;

export default function ConsoleEasterEgg() {
  useEffect(() => {
    if (hasPrintedBanner) return;
    hasPrintedBanner = true;

    console.log(
      "%c efek.me %c vulnerability researcher ",
      "background:#18181b;color:#fafafa;font-weight:700;padding:4px 8px;border-radius:4px 0 0 4px;border:1px solid #3f3f46;",
      "background:#27272a;color:#a1a1aa;padding:4px 8px;border-radius:0 4px 4px 0;border:1px solid #3f3f46;border-left:none;",
    );
    console.log(
      [
        "Poking around DevTools? Respect.",
        "Open to on-site cybersecurity internships in Istanbul (AppSec / Red Team / Vuln Research).",
        "Found a real bug here? -> https://efek.me/.well-known/security.txt",
        "Recon hint: inspect the HTTP response headers (curl -I https://efek.me).",
      ].join("\n"),
    );
  }, []);

  return null;
}
