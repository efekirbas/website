export async function getRaindrops(pageIndex = 0) {
  if (
    !process.env.RAINDROP_ACCESS_TOKEN ||
    !process.env.NEXT_PUBLIC_RAINDROP_COLLECTION_ID ||
    !process.env.NEXT_PUBLIC_RAINDROP_API_URL
  ) {
    return null;
  }

  try {
    const safePage = Math.max(0, Math.floor(Number(pageIndex) || 0));
    const queryParams = new URLSearchParams({
      page: safePage.toString(),
      perpage: "50",
    });
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_RAINDROP_API_URL}/raindrops/${process.env.NEXT_PUBLIC_RAINDROP_COLLECTION_ID}?${queryParams}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RAINDROP_ACCESS_TOKEN}`,
        },
        signal: AbortSignal.timeout(4000),
      },
    );

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
}
