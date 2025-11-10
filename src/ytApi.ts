export type Project = { id: string; name: string; shortName?: string };

declare global {
  interface Window {
    ytApp?: {
      storage: {
        get: (key: string) => Promise<unknown>;
        set: (key: string, value: unknown) => Promise<void>;
      };
    };
    YT_BASE_URL?: string;
    YT_TOKEN?: string;
  }
}

const STORAGE_KEY = 'tm.enabled';
const PAGE_SIZE = 100;

function isYouTrackContainer(): boolean {
  return typeof window !== 'undefined' && !!window.ytApp;
}

function getQueryParam(name: string): string | undefined {
  try {
    if (typeof window === 'undefined' || !('location' in window)) return undefined;
    const params = new URLSearchParams(window.location.search);
    const v = params.get(name);
    return v !== null && v !== '' ? v : undefined;
  } catch {
    return undefined;
  }
}

function apiBase(): string {
  const fromQuery = getQueryParam('yt');
  if (fromQuery) return fromQuery;
  return window.YT_BASE_URL || '';
}

function buildApiUrl(path: string): string {
  const base = apiBase();
  if (!base) return path;
  const trimmed = base.replace(/\/+$/, '');
  return `${trimmed}${path}`;
}

function authHeaders(): HeadersInit {
  const token = getQueryParam('token') || window.YT_TOKEN;
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

export async function getFlag(): Promise<boolean> {
  try {
    if (window.ytApp?.storage) {
      const raw = await window.ytApp.storage.get(STORAGE_KEY);
      if (typeof raw === 'boolean') return raw;
      if (typeof raw === 'string') return raw === 'true';
      if (typeof raw === 'number') return raw !== 0;
      if (raw && typeof raw === 'object') {
        try {
          const maybe = JSON.parse(String((raw as any).value ?? raw));
          if (typeof maybe === 'boolean') return maybe;
          if (typeof maybe === 'string') return maybe === 'true';
        } catch {}
      }
      return false;
    }
  } catch {}
  const local = localStorage.getItem(STORAGE_KEY);
  return local === 'true';
}

export async function setFlag(value: boolean): Promise<void> {
  try {
    if (window.ytApp?.storage) {
      await window.ytApp.storage.set(STORAGE_KEY, value);
      return;
    }
  } catch {}
  localStorage.setItem(STORAGE_KEY, String(value));
}

export async function fetchProjects(): Promise<Project[]> {
  if (!apiBase() && !isYouTrackContainer()) {
    return [
      { id: 'P1', name: 'Demo Project', shortName: 'DEMO' },
      { id: 'P2', name: 'Sample Project', shortName: 'SAMPLE' },
      { id: 'P3', name: 'Playground', shortName: 'PLAY' }
    ];
  }

  const all: Project[] = [];
  let skip = 0;
  for (;;) {
    const url = buildApiUrl(`/api/projects?fields=id,name,shortName&$top=${PAGE_SIZE}&$skip=${skip}`);
    const res = await fetch(url, { headers: { Accept: 'application/json', ...authHeaders() } });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Projects fetch failed: ${res.status}. URL: ${url}. When previewing locally, either set window.YT_BASE_URL and window.YT_TOKEN before loading the script OR append ?yt=YOUR_YT_URL&token=perm:YOUR_TOKEN to the page URL. Response: ${text}`);
    }
    const chunk: Project[] = await res.json();
    all.push(...chunk);
    if (chunk.length < PAGE_SIZE) break;
    skip += PAGE_SIZE;
  }
  return all;
}

export function adminProjectsUrl(): string {
  if (isYouTrackContainer()) return '/admin/projects';
  const base = apiBase();
  if (base && /^https?:/i.test(base)) {
    const trimmed = base.replace(/\/+$/, '');
    return `${trimmed}/admin/projects`;
  }
  return '/admin/projects';
}
