export interface RepoInfo {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  stars: number;
  language: string | null;
  avatarUrl: string;
  url: string;
  forks: number;
  openIssues: number;
  createdAt: string;
  updatedAt: string;
  topics: string[];
}

export interface GitHubError {
  status: number;
  message: string;
}

const GITHUB_API = "https://api.github.com";

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "StarRank/1.0",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function parseRepoUrl(input: string): { owner: string; repo: string } | null {
  const trimmed = input.trim().replace(/\/+$/, "");

  // Handle full URLs: https://github.com/owner/repo, http://github.com/owner/repo
  const urlPattern = /^https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+)/;
  const urlMatch = trimmed.match(urlPattern);
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }

  // Handle github.com/owner/repo (no protocol)
  const noProtocolPattern = /^(?:www\.)?github\.com\/([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+)/;
  const noProtocolMatch = trimmed.match(noProtocolPattern);
  if (noProtocolMatch) {
    return { owner: noProtocolMatch[1], repo: noProtocolMatch[2] };
  }

  // Handle owner/repo
  const shortPattern = /^([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+)$/;
  const shortMatch = trimmed.match(shortPattern);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  return null;
}

export async function getRepoInfo(owner: string, repo: string): Promise<RepoInfo> {
  const response = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: getHeaders(),
    next: { revalidate: 300 }, // Cache for 5 minutes
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw { status: 404, message: `Repository ${owner}/${repo} not found` } as GitHubError;
    }
    if (response.status === 403) {
      throw { status: 403, message: "GitHub API rate limit exceeded" } as GitHubError;
    }
    throw {
      status: response.status,
      message: `GitHub API error: ${response.statusText}`,
    } as GitHubError;
  }

  const data = await response.json();

  return {
    owner: data.owner.login,
    repo: data.name,
    fullName: data.full_name,
    description: data.description,
    stars: data.stargazers_count,
    language: data.language,
    avatarUrl: data.owner.avatar_url,
    url: data.html_url,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    topics: data.topics || [],
  };
}

export async function searchRepoCount(minStars: number): Promise<number> {
  const response = await fetch(
    `${GITHUB_API}/search/repositories?q=stars:>=${minStars}&per_page=1`,
    {
      headers: getHeaders(),
      next: { revalidate: 3600 }, // Cache for 1 hour
    }
  );

  if (!response.ok) {
    throw {
      status: response.status,
      message: `GitHub search API error: ${response.statusText}`,
    } as GitHubError;
  }

  const data = await response.json();
  return data.total_count;
}
