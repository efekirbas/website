import { kv } from "@vercel/kv";
import { fallbackRepositories } from "@/lib/constants";

export interface GitHubRepository {
  html_url: string;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks: number;
  archived: boolean;
  fork: boolean;
  pushed_at?: string;
}

interface RepoCacheEntry {
  repos: GitHubRepository[];
  etag: string | null;
  fetchedAt: number;
}

interface RawGitHubRepo {
  html_url?: unknown;
  name?: unknown;
  description?: unknown;
  stargazers_count?: unknown;
  forks?: unknown;
  forks_count?: unknown;
  archived?: unknown;
  fork?: unknown;
  pushed_at?: unknown;
}

const DEFAULT_GITHUB_USER = "efekirbas";
const LEGACY_OR_PLACEHOLDER_USERS = new Set(["github_username", "efeksec"]);
const CACHE_KEY = "github_repositories_v4";
const KV_RETENTION_SECONDS = 60 * 60 * 24 * 7; // Keep last known good list for 7 days
const FRESH_TTL_WITH_TOKEN_MS = 30 * 1000; // 30s when GITHUB_TOKEN is configured (5,000 req/hr)
const FRESH_TTL_UNAUTH_MS = 60 * 1000; // 60s without token (<= 60 req/hr)
const ERROR_BACKOFF_MS = 3 * 60 * 1000; // Back off 3 min on rate-limit or network failure
const MAX_PAGES = 3;

const globalCache = globalThis as typeof globalThis & {
  __efekGithubRepoCache?: RepoCacheEntry | null;
  __efekGithubRepoInFlight?: Promise<GitHubRepository[]> | null;
};

function resolveGithubUser(): string {
  const raw = process.env.NEXT_PUBLIC_GITHUB?.trim();
  if (
    raw &&
    !LEGACY_OR_PLACEHOLDER_USERS.has(raw.toLowerCase()) &&
    /^[a-zA-Z0-9-]{1,39}$/.test(raw)
  ) {
    return raw;
  }
  return DEFAULT_GITHUB_USER;
}

function normalizeRepo(raw: RawGitHubRepo): GitHubRepository | null {
  if (typeof raw.name !== "string" || typeof raw.html_url !== "string") {
    return null;
  }

  return {
    html_url: raw.html_url,
    name: raw.name,
    description: typeof raw.description === "string" ? raw.description : null,
    stargazers_count:
      typeof raw.stargazers_count === "number" ? raw.stargazers_count : 0,
    forks:
      typeof raw.forks_count === "number"
        ? raw.forks_count
        : typeof raw.forks === "number"
          ? raw.forks
          : 0,
    archived: Boolean(raw.archived),
    fork: Boolean(raw.fork),
    pushed_at: typeof raw.pushed_at === "string" ? raw.pushed_at : undefined,
  };
}

function isValidCacheEntry(value: unknown): value is RepoCacheEntry {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<RepoCacheEntry>;
  return (
    Array.isArray(candidate.repos) &&
    candidate.repos.length > 0 &&
    typeof candidate.fetchedAt === "number"
  );
}

function buildHeaders(token?: string, etag?: string | null): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "efek.me",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (etag) {
    headers["If-None-Match"] = etag;
  }
  return headers;
}

async function fetchFromGitHub(
  githubUser: string,
  token: string | undefined,
  cached: RepoCacheEntry | null,
): Promise<{ status: "updated" | "not_modified" | "error"; entry?: RepoCacheEntry }> {
  const firstUrl = `https://api.github.com/users/${encodeURIComponent(githubUser)}/repos?per_page=100&type=owner&sort=updated&page=1`;
  const firstRes = await fetch(firstUrl, {
    cache: "no-store",
    headers: buildHeaders(token, cached?.etag),
    signal: AbortSignal.timeout(4000),
  });

  if (firstRes.status === 304 && cached) {
    return {
      status: "not_modified",
      entry: {
        ...cached,
        fetchedAt: Date.now(),
      },
    };
  }

  if (!firstRes.ok) {
    return { status: "error" };
  }

  const firstData = await firstRes.json();
  if (!Array.isArray(firstData)) {
    return { status: "error" };
  }

  const collected: GitHubRepository[] = [];
  const seen = new Set<string>();

  const pushPage = (items: RawGitHubRepo[]) => {
    for (const item of items) {
      const normalized = normalizeRepo(item);
      if (!normalized) continue;
      const key = normalized.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        collected.push(normalized);
      }
    }
  };

  pushPage(firstData);

  // Paginate if the user has >= 100 public repositories
  if (firstData.length === 100) {
    for (let page = 2; page <= MAX_PAGES; page++) {
      const pageUrl = `https://api.github.com/users/${encodeURIComponent(githubUser)}/repos?per_page=100&type=owner&sort=updated&page=${page}`;
      const pageRes = await fetch(pageUrl, {
        cache: "no-store",
        headers: buildHeaders(token),
        signal: AbortSignal.timeout(4000),
      });
      if (!pageRes.ok) break;
      const pageData = await pageRes.json();
      if (!Array.isArray(pageData) || pageData.length === 0) break;
      pushPage(pageData);
      if (pageData.length < 100) break;
    }
  }

  return {
    status: "updated",
    entry: {
      repos: collected,
      etag: firstRes.headers.get("etag"),
      fetchedAt: Date.now(),
    },
  };
}

async function saveCache(entry: RepoCacheEntry, hasKv: boolean): Promise<void> {
  globalCache.__efekGithubRepoCache = entry;
  if (hasKv) {
    try {
      await kv.set(CACHE_KEY, entry, { ex: KV_RETENTION_SECONDS });
    } catch (error) {
      console.error("Failed to save GitHub repositories to KV:", error);
    }
  }
}

async function refreshRepositories(): Promise<GitHubRepository[]> {
  const token = process.env.GITHUB_TOKEN?.trim() || undefined;
  const freshTtlMs = token ? FRESH_TTL_WITH_TOKEN_MS : FRESH_TTL_UNAUTH_MS;
  const hasKv = Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN,
  );

  let cached: RepoCacheEntry | null = globalCache.__efekGithubRepoCache ?? null;

  if (cached && Date.now() - cached.fetchedAt < freshTtlMs) {
    return cached.repos;
  }

  if (hasKv) {
    try {
      const kvEntry = await kv.get<unknown>(CACHE_KEY);
      if (
        isValidCacheEntry(kvEntry) &&
        (!cached || kvEntry.fetchedAt > cached.fetchedAt)
      ) {
        cached = kvEntry;
        globalCache.__efekGithubRepoCache = kvEntry;
        if (Date.now() - kvEntry.fetchedAt < freshTtlMs) {
          return kvEntry.repos;
        }
      }
    } catch (error) {
      console.error("Failed to read GitHub repositories from KV:", error);
    }
  }

  const githubUser = resolveGithubUser();

  try {
    let result = await fetchFromGitHub(githubUser, token, cached);

    // If a custom NEXT_PUBLIC_GITHUB env var points to an invalid/renamed handle, retry default
    if (result.status === "error" && githubUser !== DEFAULT_GITHUB_USER) {
      result = await fetchFromGitHub(DEFAULT_GITHUB_USER, token, null);
    }

    if (
      (result.status === "updated" || result.status === "not_modified") &&
      result.entry &&
      result.entry.repos.length > 0
    ) {
      await saveCache(result.entry, hasKv);
      return result.entry.repos;
    }

    // Preserve last known good live data on transient API errors or rate limits
    if (cached) {
      const backedOff: RepoCacheEntry = {
        ...cached,
        fetchedAt: Date.now() - freshTtlMs + ERROR_BACKOFF_MS,
      };
      await saveCache(backedOff, hasKv);
      return cached.repos;
    }
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      (error as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }
    console.error("Error fetching GitHub repositories:", error);
    if (cached) {
      const backedOff: RepoCacheEntry = {
        ...cached,
        fetchedAt: Date.now() - freshTtlMs + ERROR_BACKOFF_MS,
      };
      await saveCache(backedOff, hasKv);
      return cached.repos;
    }
  }

  return fallbackRepositories;
}

export async function getGitHubRepositories(): Promise<GitHubRepository[]> {
  if (!globalCache.__efekGithubRepoInFlight) {
    globalCache.__efekGithubRepoInFlight = refreshRepositories().finally(() => {
      globalCache.__efekGithubRepoInFlight = null;
    });
  }
  return globalCache.__efekGithubRepoInFlight;
}
