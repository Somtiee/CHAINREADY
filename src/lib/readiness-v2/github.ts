export interface GithubRepositoryEvidence {
  url: string;
  fullName: string;
  exists: boolean;
  isPublic: boolean;
  readme: boolean | null;
  license: string | null;
  latestCommit: { sha: string; message: string; date: string | null; url: string } | null;
  declaredCommitExists: boolean | null;
  declaredCommitUrl: string | null;
  ciIndicators: string[];
  testIndicators: string[];
  error: string | null;
}

const REPO = /^https:\/\/github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})(?:\.git)?\/?$/i;

export function parseGithubRepository(value: string) {
  const match = value.trim().match(REPO);
  if (!match) throw new Error("Enter a public repository URL in the form https://github.com/owner/repository.");
  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, "");
  return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

async function githubFetch(path: string, signal: AbortSignal) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "ChainReady-readiness-scanner",
      ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    signal,
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? "GitHub API rate limit reached." : `GitHub API returned HTTP ${response.status}.`);
  const length = Number(response.headers.get("content-length") ?? 0);
  if (length > 1_000_000) throw new Error("GitHub response exceeded the safe size limit.");
  const raw = await response.text();
  if (new TextEncoder().encode(raw).byteLength > 1_000_000) throw new Error("GitHub response exceeded the safe size limit.");
  try { return JSON.parse(raw) as unknown; } catch { throw new Error("GitHub returned malformed JSON."); }
}

export async function inspectGithubRepository(repository: string, expectedCommit?: string | null): Promise<GithubRepositoryEvidence> {
  const parsed = parseGithubRepository(repository);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  const empty: GithubRepositoryEvidence = { url: parsed.url, fullName: `${parsed.owner}/${parsed.repo}`, exists: false, isPublic: false, readme: null, license: null, latestCommit: null, declaredCommitExists: expectedCommit ? false : null, declaredCommitUrl: null, ciIndicators: [], testIndicators: [], error: null };
  try {
    const base = `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`;
    const repoData = await githubFetch(base, controller.signal) as Record<string, unknown> | null;
    if (!repoData) return empty;
    empty.exists = true;
    empty.isPublic = repoData.private === false;
    const [readme, license, commits, contents, workflows, declared] = await Promise.all([
      githubFetch(`${base}/readme`, controller.signal),
      githubFetch(`${base}/license`, controller.signal),
      githubFetch(`${base}/commits?per_page=1`, controller.signal),
      githubFetch(`${base}/contents`, controller.signal),
      githubFetch(`${base}/actions/workflows?per_page=100`, controller.signal),
      expectedCommit ? githubFetch(`${base}/commits/${encodeURIComponent(expectedCommit)}`, controller.signal) : Promise.resolve(null),
    ]);
    empty.readme = readme !== null;
    const licenseData = license as Record<string, unknown> | null;
    const licenseInfo = licenseData?.license as Record<string, unknown> | undefined;
    empty.license = typeof licenseInfo?.spdx_id === "string" ? licenseInfo.spdx_id : licenseData ? "Detected" : null;
    const latest = Array.isArray(commits) ? commits[0] as Record<string, unknown> | undefined : undefined;
    const commit = latest?.commit as Record<string, unknown> | undefined;
    const author = commit?.author as Record<string, unknown> | undefined;
    if (latest && typeof latest.sha === "string") empty.latestCommit = { sha: latest.sha, message: typeof commit?.message === "string" ? commit.message.split("\n")[0].slice(0, 200) : "Commit metadata unavailable", date: typeof author?.date === "string" ? author.date : null, url: `${parsed.url}/commit/${latest.sha}` };
    if (expectedCommit) {
      const declaredData = declared as Record<string, unknown> | null;
      empty.declaredCommitExists = declaredData !== null;
      if (declaredData && typeof declaredData.sha === "string") empty.declaredCommitUrl = `${parsed.url}/commit/${declaredData.sha}`;
    }
    const names = Array.isArray(contents) ? contents.map((item) => String((item as Record<string, unknown>).name ?? "").toLowerCase()) : [];
    const workflowData = workflows as Record<string, unknown> | null;
    if (typeof workflowData?.total_count === "number" && workflowData.total_count > 0) empty.ciIndicators.push(`${workflowData.total_count} GitHub Actions workflow(s)`);
    if (names.includes(".github")) empty.ciIndicators.push(".github directory");
    for (const name of ["test", "tests", "spec", "vitest.config.ts", "vitest.config.mts", "jest.config.js", "hardhat.config.ts", "foundry.toml"]) if (names.includes(name)) empty.testIndicators.push(name);
    return empty;
  } catch (error) {
    empty.error = error instanceof Error && error.name === "AbortError" ? "GitHub checks timed out." : error instanceof Error ? error.message : "GitHub checks failed.";
    return empty;
  } finally { clearTimeout(timer); }
}

