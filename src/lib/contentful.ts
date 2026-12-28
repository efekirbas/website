import { isDevelopment } from "@/lib/utils";
import { fallbackSocials } from "@/lib/constants";

async function fetchGraphQL(query: string, preview = isDevelopment) {
  const spaceId = process.env.CONTENTFUL_SPACE_ID;
  if (!spaceId || !/^[a-zA-Z0-9_-]+$/.test(spaceId)) {
    return undefined;
  }
  const token = preview
    ? process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN
    : process.env.CONTENTFUL_ACCESS_TOKEN;
  if (!token) {
    return undefined;
  }

  try {
    const res = await fetch(
      `https://graphql.contentful.com/content/v1/spaces/${spaceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) return undefined;
    return await res.json();
  } catch (error) {
    return undefined;
  }
}

export async function getAllPostSlugs(preview = isDevelopment) {
  const entries = await fetchGraphQL(
    `query {
      blogCollection(preview: ${preview}) {
        items {
            slug
        }
      }
    }`,
    preview,
  );

  return entries?.data?.blogCollection?.items ?? [];
}

export async function getAllPosts(preview = isDevelopment) {
  const entries = await fetchGraphQL(
    `query {
      blogCollection(preview: ${preview}) {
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
    preview,
  );

  return entries?.data?.blogCollection?.items ?? [];
}

function sanitizeGraphQLString(str: string): string {
  return JSON.stringify(str || "");
}

export async function getPostSeo(slug: string, preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      blogCollection(where: { slug: ${sanitizeGraphQLString(slug)} }, preview: ${preview}, limit: 1) {
        items {
            seo
            sys {
              firstPublishedAt
              publishedAt
            }
        }
      }
    }`,
    preview,
  );

  return entry?.data?.blogCollection?.items?.[0];
}

export async function getPageSeo(page: string, preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      seoCollection(where: { page: ${sanitizeGraphQLString(page)} }, preview: ${preview}, limit: 1) {
        items {
            title
            description,
            imageTitle,
            imageDescription
        }
      }
    }`,
    preview,
  );

  return entry?.data?.seoCollection?.items?.[0];
}

export async function getProjects(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      projectsCollection(preview: ${preview}) {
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
    preview,
  );
  return entry?.data?.projectsCollection?.items ?? [];
}

const REMOVED_SOCIALS = ["x", "x (twitter)", "twitter", "linkedin"];
const INSTAGRAM_URL = "https://www.instagram.com/efekirbas78";

function isActiveSocial(item: { name?: string; url?: string } | null | undefined) {
  if (!item) return false;
  const name = item.name?.trim().toLowerCase() ?? "";
  const url = item.url?.trim().toLowerCase() ?? "";
  return (
    !REMOVED_SOCIALS.includes(name) &&
    !url.includes("x.com/") &&
    !url.includes("twitter.com/") &&
    !url.includes("linkedin.com/")
  );
}

function normalizeSocial<T extends { name?: string; url?: string }>(item: T): T {
  const name = item.name?.trim().toLowerCase() ?? "";
  const url = item.url?.trim().toLowerCase() ?? "";
  if (name === "instagram" || url.includes("instagram.com/")) {
    return { ...item, url: INSTAGRAM_URL };
  }
  return item;
}

export async function getSocials(preview = isDevelopment) {
  try {
    const entry = await fetchGraphQL(
      `query {
        socialsCollection(preview: ${preview}) {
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
      preview,
    );
    const items = entry?.data?.socialsCollection?.items;
    if (Array.isArray(items) && items.length > 0) {
      return items.filter(isActiveSocial).map(normalizeSocial);
    }
  } catch (error) {
    // fallback
  }
  return fallbackSocials.filter(isActiveSocial).map(normalizeSocial);
}

export async function getExperiences(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      experiencesCollection(preview: ${preview}) {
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
    preview,
  );
  return entry?.data?.experiencesCollection?.items ?? [];
}

export async function getTechnologies(preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      technologiesCollection(preview: ${preview}) {
        items {
            category
            data
            sys {
              firstPublishedAt
            }
        }
      }
    }`,
    preview,
  );
  return entry?.data?.technologiesCollection?.items ?? [];
}

export async function getPost(slug: string, preview = isDevelopment) {
  const entry = await fetchGraphQL(
    `query {
      blogCollection(where: { slug: ${sanitizeGraphQLString(slug)} }, preview: ${preview}, limit: 1) {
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
    preview,
  );

  return entry?.data?.blogCollection?.items?.[0];
}
