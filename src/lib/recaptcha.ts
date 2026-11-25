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

  const response = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    },
  );

  const data = await response.json();
  return {
    success: data.success,
    score: data.score,
    action: data.action,
    challengeTimestamp: data.challenge_ts,
    hostname: data.hostname,
  };
}
