import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';

import Toggle from '@jetbrains/ring-ui/components/toggle/toggle';
import Input from '@jetbrains/ring-ui/components/input/input';
import Panel from '@jetbrains/ring-ui/components/panel/panel';
import LoaderInline from '@jetbrains/ring-ui/components/loader-inline/loader-inline';

import {fetchProjects, getFlag, setFlag, type Project, adminProjectsUrl} from './ytApi';

function App() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState('');
  const [flag, setFlagState] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setError(null);
        const [proj, fl] = await Promise.all([fetchProjects(), getFlag()]);
        if (cancelled) return;
        setProjects(proj);
        setFlagState(fl);
      } catch (e: any) {
        if (!cancelled) setError(e?.message || String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function onToggle(next: boolean) {
    setSaving(true);
    setFlagState(next);
    try {
      await setFlag(next);
    } catch (e: any) {
      setError(e?.message || String(e));
      setFlagState(!next);
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.shortName || '').toLowerCase().includes(q)
    );
  }, [filter, projects]);

  return (
    <div style={{padding: 16, maxWidth: 900, margin: '0 auto', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto'}}>
      <h2 style={{marginTop: 0}}>Test Management</h2>

      <Panel className="rg-panel" style={{padding: 16}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Toggle
            checked={flag}
            disabled={saving}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onToggle(e.target.checked)}
          />
          <div>
            <div style={{fontWeight: 600}}>Enable Test Management</div>
            <div style={{color: '#666'}}>This flag is stored on the server and affects all projects.</div>
          </div>
          {saving && <LoaderInline/>}
        </div>
        {error && (
          <div style={{marginTop: 12, color: '#c00'}}>Error: {error}</div>
        )}
      </Panel>

      <div style={{height: 16}}/>

      <Panel className="rg-panel" style={{padding: 16}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 12}}>
          <div style={{fontWeight: 600}}>Projects</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <Input
              placeholder="Filter projects…"
              value={filter}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter(e.target.value)}
            />
            <button
              type="button"
              onClick={() => window.open(adminProjectsUrl(), '_blank')}
              style={{padding: '6px 10px', border: '1px solid #ddd', borderRadius: 4, background: '#f7f7f7', cursor: 'pointer'}}
              title="Open YouTrack Projects administration"
            >
              Create project…
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}><LoaderInline/> Loading projects…</div>
        ) : (
          <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
            {filtered.map(p => (
              <li key={p.id} style={{padding: '8px 0', borderBottom: '1px solid #eee'}}>
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                  <span>{p.name}</span>
                  <span style={{color: '#888'}}>{p.shortName || p.id}</span>
                </div>
              </li>
            ))}
            {filtered.length === 0 && (
              <li style={{color: '#888'}}>
                No projects match your filter.
                <span> </span>
                <button
                  type="button"
                  onClick={() => window.open(adminProjectsUrl(), '_blank')}
                  style={{padding: '4px 8px', border: '1px solid #ddd', borderRadius: 4, background: '#fafafa', cursor: 'pointer', marginLeft: 8}}
                >
                  Create a project
                </button>
              </li>
            )}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function mount() {
  const containerId = 'yt-app-root';
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    document.body.appendChild(container);
  }
  createRoot(container).render(<App/>);
}

export { mount };

mount();
