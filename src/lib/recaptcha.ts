function isAllowedRecaptchaHostname(hostname: unknown): boolean {
  if (typeof hostname !== "string" || !hostname) {
    return false;
  }
  const normalized = hostname.trim().toLowerCase();
  const allowedHosts = new Set<string>(["efek.me", "www.efek.me"]);

  if (process.env.VERCEL_URL) {
    allowedHosts.add(process.env.VERCEL_URL.trim().toLowerCase());
  }
  if (process.env.VERCEL_BRANCH_URL) {
    allowedHosts.add(process.env.VERCEL_BRANCH_URL.trim().toLowerCase());
  }
  if (process.env.NODE_ENV !== "production") {
    allowedHosts.add("localhost");
    allowedHosts.add("127.0.0.1");
  }

  return allowedHosts.has(normalized);
}

export async function verifyRecaptchaToken(token: string, remoteIp?: string) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return {
      success: false,
      score: 0,
    };
  }

  const params = new URLSearchParams({
    secret,
    response: token,
  });

  if (remoteIp && remoteIp !== "unknown") {
    params.set("remoteip", remoteIp);
  }

  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      return {
        success: false,
        score: 0,
      };
    }

    const data = await response.json();
    const validAction = data.action === "contact_form";
    const validHostname = isAllowedRecaptchaHostname(data.hostname);
    const score = typeof data.score === "number" ? data.score : 0;

    return {
      success: Boolean(data.success) && validAction && validHostname,
      score,
      action: data.action,
      challengeTimestamp: data.challenge_ts,
      hostname: data.hostname,
    };
  } catch {
    return {
      success: false,
      score: 0,
    };
  }
}
