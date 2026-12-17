export async function verifyRecaptchaToken(token: string) {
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
    const validAction = !data.action || data.action === "contact_form";
    const score = typeof data.score === "number" ? data.score : 0;

    return {
      success: Boolean(data.success) && validAction,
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
