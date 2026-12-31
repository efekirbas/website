import { isDevelopment } from "@/lib/utils";
import { fallbackSocials } from "@/lib/constants";

const SAFE_SLUG_PATTERN = /^[a-zA-Z0-9_-]{1,120}$/;
const SAFE_PAGE_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

async function fetchGraphQL(
  query: string,
  variables: Record<string, unknown> = {},
  preview = isDevelopment,
) {
  const spaceId = process.env.CONTENTFUL_SPACE_ID?.trim();
  if (!spaceId || !/^[a-zA-Z0-9_-]+$/.test(spaceId)) {
    return undefined;
  }
  const token = (
    preview
      ? process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN
      : process.env.CONTENTFUL_ACCESS_TOKEN
  )?.trim();
  if (!token) {
    return undefined;
  }

  try {
    const res = await fetch(
      `https://graphql.contentful.com/content/v1/spaces/${encodeURIComponent(spaceId)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) return undefined;
    return await res.json();
  } catch {
    return undefined;
  }
}

export async function getAllPostSlugs(preview = isDevelopment) {
  const entries = await fetchGraphQL(
    `query AllPostSlugs($preview: Boolean!) {
      blogCollection(preview: $preview) {
        items {
          slug
        }
      }
    }`,
    { preview: Boolean(preview) },
    preview,
  );

  return entries?.data?.blogCollection?.items ?? [];
}

export async function getAllPosts(preview = isDevelopment) {
  const entries = await fetchGraphQL(
    `query AllPosts($preview: Boolean!) {
      blogCollection(preview: $preview) {
        items {
          cover {
            url
            width
            height
          }
          slug
          title
          description
          sys {
            firstPublishedAt
            publishedAt
          }
        }
      }
    }`,
    { preview: Boolean(preview) },
    preview,
  );

  return entries?.data?.blogCollection?.items ?? [];
}

export async function getPostSeo(slug: string, preview = isDevelopment) {
  if (!slug || !SAFE_SLUG_PATTERN.test(slug)) {
    return undefined;
  }

  const entry = await fetchGraphQL(
    `query PostSeo($slug: String!, $preview: Boolean!) {
      blogCollection(where: { slug: $slug }, preview: $preview, limit: 1) {
        items {
          seo
          sys {
            firstPublishedAt
            publishedAt
          }
        }
      }
    }`,
    { slug, preview: Boolean(preview) },
    preview,
  );

  return entry?.data?.blogCollection?.items?.[0];
}

export async function getPageSeo(page: string, preview = isDevelopment) {
  if (!page || !SAFE_PAGE_PATTERN.test(page)) {
    return undefined;
  }

  const entry = await fetchGraphQL(
    `query PageSeo($page: String!, $preview: Boolean!) {
      seoCollection(where: { page: $page }, preview: $preview, limit: 1) {
        items {
          title
          description
          imageTitle
          imageDescription
        }
      }
    }`,
    { page, preview: Boolean(preview) },
    preview,
  );

  return entry?.data?.seoCollection?.items?.[0];
}

export async function getProjects(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query Projects($preview: Boolean!) {
      projectsCollection(preview: $preview) {
        items {
          image {
            url
            width
            height
          }
          title
          href
          role
          deprecated
          invert
          sys {
            publishedAt
          }
        }
      }
    }`,
    { preview: Boolean(preview) },
    preview,
  );
  return entry?.data?.projectsCollection?.items ?? [];
}

const REMOVED_SOCIALS = new Set(["x", "x (twitter)", "twitter", "linkedin"]);
const REMOVED_SOCIAL_HOSTS = new Set([
  "x.com",
  "www.x.com",
  "twitter.com",
  "www.twitter.com",
  "linkedin.com",
  "www.linkedin.com",
]);
const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com"]);
const INSTAGRAM_URL = "https://www.instagram.com/efekirbas78";

function extractHostname(rawUrl?: string): string {
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl.trim()).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isActiveSocial(item: { name?: string; url?: string } | null | undefined) {
  if (!item) return false;
  const name = item.name?.trim().toLowerCase() ?? "";
  const hostname = extractHostname(item.url);
  return !REMOVED_SOCIALS.has(name) && !REMOVED_SOCIAL_HOSTS.has(hostname);
}

function normalizeSocial<T extends { name?: string; url?: string }>(item: T): T {
  const name = item.name?.trim().toLowerCase() ?? "";
  const hostname = extractHostname(item.url);
  if (name === "instagram" || INSTAGRAM_HOSTS.has(hostname)) {
    return { ...item, url: INSTAGRAM_URL };
  }
  return item;
}

export async function getSocials(preview = isDevelopment) {
  try {
    const entry = await fetchGraphQL(
      `query Socials($preview: Boolean!) {
        socialsCollection(preview: $preview) {
          items {
            name
            url
            icon
            sys {
              publishedAt
            }
          }
        }
      }`,
      { preview: Boolean(preview) },
      preview,
    );
    const items = entry?.data?.socialsCollection?.items;
    if (Array.isArray(items) && items.length > 0) {
      return items.filter(isActiveSocial).map(normalizeSocial);
    }
  } catch {
    // fallback
  }
  return fallbackSocials.filter(isActiveSocial).map(normalizeSocial);
}

export async function getExperiences(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query Experiences($preview: Boolean!) {
      experiencesCollection(preview: $preview) {
        items {
          image {
            url
            width
            height
          }
          title
          description
          present
          role
          href
          startDate
          endDate
          invert
          sys {
            publishedAt
          }
        }
      }
    }`,
    { preview: Boolean(preview) },
    preview,
  );
  return entry?.data?.experiencesCollection?.items ?? [];
}

export async function getTechnologies(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query Technologies($preview: Boolean!) {
      technologiesCollection(preview: $preview) {
        items {
          category
          data
          sys {
            firstPublishedAt
          }
        }
      }
    }`,
    { preview: Boolean(preview) },
    preview,
  );
  return entry?.data?.technologiesCollection?.items ?? [];
}

export async function getPost(slug: string, preview = isDevelopment) {
  if (!slug || !SAFE_SLUG_PATTERN.test(slug)) {
    return undefined;
  }

  const entry = await fetchGraphQL(
    `query Post($slug: String!, $preview: Boolean!) {
      blogCollection(where: { slug: $slug }, preview: $preview, limit: 1) {
        items {
          cover {
            url
            width
            height
          }
          slug
          title
          description
          content {
            json
          }
          sys {
            firstPublishedAt
            publishedAt
          }
        }
      }
    }`,
    { slug, preview: Boolean(preview) },
    preview,
  );

  return entry?.data?.blogCollection?.items?.[0];
}
