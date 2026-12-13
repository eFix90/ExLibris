export const APP_VERSION = '1.0.2';

/**
 * GitHub repository in the format "owner/repo" used for in-app update checks.
 * Can be overridden via VITE_GITHUB_REPO in .env
 */
export const GITHUB_REPO =
  (import.meta.env.VITE_GITHUB_REPO as string | undefined)?.trim() ||
  'eFix90/ExLibris';

export interface AppUpdateInfo {
  latestVersion: string;
  currentVersion: string;
  releaseName: string;
  releaseNotes: string;
  apkDownloadUrl: string | null;
  releasePageUrl: string;
  publishedAt: string;
}

function parseSemver(version: string): [number, number, number] {
  const clean = version.replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((n) => parseInt(n, 10) || 0);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export function isNewerVersion(latest: string, current: string): boolean {
  const [lMaj, lMin, lPat] = parseSemver(latest);
  const [cMaj, cMin, cPat] = parseSemver(current);
  if (lMaj !== cMaj) return lMaj > cMaj;
  if (lMin !== cMin) return lMin > cMin;
  return lPat > cPat;
}

/**
 * Checks GitHub Releases API (free, no token needed for public repos)
 * for a newer ExLibris release and finds the attached .apk asset.
 */
export async function checkForGithubUpdate(): Promise<AppUpdateInfo | null> {
  if (!GITHUB_REPO || !GITHUB_REPO.includes('/')) return null;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const tag = typeof data.tag_name === 'string' ? data.tag_name : '';
    if (!tag || !isNewerVersion(tag, APP_VERSION)) {
      return null;
    }

    const assets = Array.isArray(data.assets)
      ? (data.assets as Array<{ name?: string; browser_download_url?: string }>)
      : [];
    const apkAsset = assets.find((a) => a.name?.toLowerCase().endsWith('.apk'));

    return {
      latestVersion: tag.replace(/^v/i, ''),
      currentVersion: APP_VERSION,
      releaseName: (data.name as string) || `ExLibris ${tag}`,
      releaseNotes: (data.body as string) || '',
      apkDownloadUrl: apkAsset?.browser_download_url ?? null,
      releasePageUrl: (data.html_url as string) || `https://github.com/${GITHUB_REPO}/releases/latest`,
      publishedAt: (data.published_at as string) || '',
    };
  } catch {
    return null;
  }
}
