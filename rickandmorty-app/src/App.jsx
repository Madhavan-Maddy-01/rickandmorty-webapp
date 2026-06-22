import { useState, useEffect, useCallback, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";

// ── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@2.44.0/tabler-icons.min.css');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #ffffff;
    --bg-secondary: #f5f5f3;
    --text: #1a1a18;
    --text-secondary: #6b6b67;
    --border: rgba(0,0,0,0.12);
    --border-hover: rgba(0,0,0,0.3);
    --radius-md: 8px;
    --radius-lg: 12px;
    --alive-bg: #EAF3DE; --alive-text: #3B6D11;
    --dead-bg: #FCEBEB;  --dead-text: #A32D2D;
    --unk-bg: #f1efe8;   --unk-text: #5f5e5a;
    --accent: #185FA5;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #1c1c1a;
      --bg-secondary: #262624;
      --text: #f0efe8;
      --text-secondary: #9a9993;
      --border: rgba(255,255,255,0.12);
      --border-hover: rgba(255,255,255,0.3);
      --alive-bg: #173404; --alive-text: #C0DD97;
      --dead-bg: #501313;  --dead-text: #F7C1C1;
      --unk-bg: #2c2c2a;   --unk-text: #b4b2a9;
      --accent: #85B7EB;
    }
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--bg-secondary);
    color: var(--text);
    min-height: 100vh;
  }

  .rm-wrapper { max-width: 1100px; margin: 0 auto; padding: 0 1.25rem 3rem; }

  /* Header */
  .rm-header {
    padding: 2rem 0 1.25rem;
    border-bottom: 0.5px solid var(--border);
    margin-bottom: 1.75rem;
    display: flex; align-items: center;
    justify-content: space-between;
    flex-wrap: wrap; gap: 0.75rem;
  }
  .rm-header h1 { font-size: 24px; font-weight: 600; color: var(--text); display: flex; align-items: center; gap: 10px; }
  .rm-header p  { font-size: 14px; color: var(--text-secondary); margin-top: 4px; }
  .api-badge {
    font-size: 12px; color: var(--accent);
    background: var(--bg); border: 0.5px solid var(--border);
    border-radius: var(--radius-md); padding: 4px 10px;
    text-decoration: none; display: inline-flex; align-items: center; gap: 5px;
  }
  .api-badge:hover { border-color: var(--border-hover); }

  /* Stats */
  .rm-stats { display: grid; grid-template-columns: repeat(5,1fr); gap: 10px; margin-bottom: 1.5rem; }
  .stat-card { background: var(--bg); border-radius: var(--radius-md); padding: 0.9rem 1rem; border: 0.5px solid var(--border); }
  .stat-card .s-label { font-size: 12px; color: var(--text-secondary); margin-bottom: 4px; }
  .stat-card .s-value { font-size: 24px; font-weight: 600; color: var(--text); }

  /* Controls */
  .rm-controls { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 1.25rem; }
  .rm-controls input, .rm-controls select {
    height: 38px; padding: 0 12px;
    border: 0.5px solid var(--border); border-radius: var(--radius-md);
    background: var(--bg); color: var(--text);
    font-size: 14px; outline: none;
    transition: border-color 0.15s;
  }
  .rm-controls input:focus, .rm-controls select:focus { border-color: var(--border-hover); }
  .rm-controls input { flex: 1; min-width: 200px; }
  .rm-controls select { min-width: 140px; cursor: pointer; }
  .rm-controls input::placeholder { color: var(--text-secondary); }

  .result-count { font-size: 13px; color: var(--text-secondary); margin-bottom: 1rem; }

  /* Grid */
  .rm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(155px,1fr)); gap: 14px; margin-bottom: 1.75rem; }

  .rm-card {
    background: var(--bg); border: 0.5px solid var(--border);
    border-radius: var(--radius-lg); overflow: hidden;
    cursor: pointer; transition: border-color 0.15s, transform 0.1s;
  }
  .rm-card:hover { border-color: var(--border-hover); transform: translateY(-2px); }
  .rm-card:focus { outline: 2px solid var(--accent); outline-offset: 2px; }
  .rm-card img { width: 100%; aspect-ratio: 1; display: block; object-fit: cover; }
  .card-body { padding: 10px 12px 12px; }
  .card-name { font-size: 13px; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .card-species { font-size: 11px; color: var(--text-secondary); margin-top: 2px; }

  /* Badges */
  .badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; padding: 3px 8px; border-radius: 999px; margin-top: 6px; font-weight: 500; }
  .badge .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
  .alive   { background: var(--alive-bg); color: var(--alive-text); }
  .dead    { background: var(--dead-bg);  color: var(--dead-text); }
  .unknown { background: var(--unk-bg);   color: var(--unk-text); }

  /* States */
  .rm-state { text-align: center; padding: 4rem 1rem; color: var(--text-secondary); font-size: 14px; grid-column: 1/-1; }
  .rm-state i { font-size: 36px; display: block; margin-bottom: 0.75rem; }
  .spinner { animation: spin 1s linear infinite; display: inline-block; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Pagination */
  .rm-pagination { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap; }
  .rm-pagination button {
    min-width: 36px; height: 36px; padding: 0 10px;
    border: 0.5px solid var(--border); border-radius: var(--radius-md);
    background: var(--bg); color: var(--text);
    font-size: 13px; cursor: pointer; transition: background 0.1s, border-color 0.1s;
  }
  .rm-pagination button:hover:not(:disabled) { background: var(--bg-secondary); border-color: var(--border-hover); }
  .rm-pagination button.pg-active { border-color: var(--accent); color: var(--accent); font-weight: 600; }
  .rm-pagination button:disabled { opacity: 0.35; cursor: not-allowed; }
  .pg-input-group { display: flex; align-items: center; gap: 6px; }
  .pg-label { font-size: 13px; color: var(--text-secondary); }
  .pg-input {
    width: 56px; height: 36px; text-align: center;
    border: 0.5px solid var(--border); border-radius: var(--radius-md);
    background: var(--bg); color: var(--text);
    font-size: 14px; outline: none; -moz-appearance: textfield;
  }
  .pg-input::-webkit-inner-spin-button,
  .pg-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  .pg-input:focus { border-color: var(--border-hover); }
  .pg-go { min-width: 44px; }

  /* Modal */
  .rm-overlay {
    display: none; position: fixed; inset: 0;
    background: rgba(0,0,0,0.5); z-index: 200;
    align-items: center; justify-content: center; padding: 1rem;
  }
  .rm-overlay.open { display: flex; }
  .rm-modal {
    background: var(--bg); border-radius: var(--radius-lg);
    border: 0.5px solid var(--border);
    width: 360px; max-width: 95vw; overflow: hidden;
    animation: slideUp 0.2s ease;
  }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .rm-modal img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
  .modal-body { padding: 1.25rem; }
  .modal-name { font-size: 20px; font-weight: 600; color: var(--text); margin-bottom: 1rem; }
  .detail-row { display: flex; justify-content: space-between; align-items: flex-start; font-size: 13px; padding: 7px 0; border-bottom: 0.5px solid var(--border); }
  .detail-row:last-of-type { border-bottom: none; }
  .detail-label { color: var(--text-secondary); }
  .detail-val { color: var(--text); font-weight: 500; text-align: right; max-width: 58%; }
  .modal-close-btn {
    width: 100%; margin-top: 1rem; height: 38px;
    border: 0.5px solid var(--border); border-radius: var(--radius-md);
    background: var(--bg); color: var(--text);
    font-size: 14px; cursor: pointer; transition: background 0.1s;
  }
  .modal-close-btn:hover { background: var(--bg-secondary); }

  /* Footer */
  .rm-footer { text-align: center; font-size: 12px; color: var(--text-secondary); margin-top: 3rem; padding-top: 1.5rem; border-top: 0.5px solid var(--border); }
  .rm-footer a { color: var(--accent); text-decoration: none; }

  @media (max-width: 650px) {
    .rm-stats { grid-template-columns: repeat(3,1fr); }
    .rm-header { flex-direction: column; align-items: flex-start; }
  }
  @media (max-width: 450px) {
    .rm-stats { grid-template-columns: repeat(2,1fr); }
  }
`;

// ── Helpers ──────────────────────────────────────────────────────────────────
const API = "https://rickandmortyapi.com/api/character";

function statusClass(s) {
  if (!s) return "unknown";
  const l = s.toLowerCase();
  if (l === "alive") return "alive";
  if (l === "dead") return "dead";
  return "unknown";
}

function buildUrl(page, search, status, species, gender) {
  let url = `${API}?page=${page}`;
  if (search)  url += `&name=${encodeURIComponent(search)}`;
  if (status)  url += `&status=${encodeURIComponent(status)}`;
  if (species) url += `&species=${encodeURIComponent(species)}`;
  if (gender)  url += `&gender=${encodeURIComponent(gender)}`;
  return url;
}

// ── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <div className="s-label">{label}</div>
      <div className="s-value">{value ?? "—"}</div>
    </div>
  );
}

function Badge({ status }) {
  return (
    <span className={`badge ${statusClass(status)}`}>
      <span className="dot" />
      {status}
    </span>
  );
}

function CharacterCard({ character, onClick }) {
  return (
    <div
      className="rm-card"
      role="listitem"
      tabIndex={0}
      onClick={() => onClick(character)}
      onKeyDown={(e) => e.key === "Enter" && onClick(character)}
      aria-label={character.name}
    >
      <img src={character.image} alt={character.name} loading="lazy" />
      <div className="card-body">
        <div className="card-name">{character.name}</div>
        <div className="card-species">
          {character.species}
          {character.type ? ` · ${character.type}` : ""}
        </div>
        <Badge status={character.status} />
      </div>
    </div>
  );
}

function Pagination({ current, total, onPageChange }) {
  const [inputVal, setInputVal] = useState("");

  if (total <= 1) return null;

  const handleGo = () => {
    const page = parseInt(inputVal, 10);
    if (page >= 1 && page <= total) {
      onPageChange(page);
      setInputVal("");
    }
  };

  return (
    <nav className="rm-pagination" aria-label="Pagination">
      <button
        onClick={() => onPageChange(current - 1)}
        disabled={current === 1}
        aria-label="Previous page"
      >
        <i className="ti ti-chevron-left" aria-hidden="true" /> Prev page
      </button>

      <div className="pg-input-group">
        <span className="pg-label">Page</span>
        <input
          className="pg-input"
          type="number"
          min={1}
          max={total}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGo()}
          placeholder={String(current)}
          aria-label="Enter page number"
        />
        <span className="pg-label">of {total}</span>
        <button className="pg-go" onClick={handleGo}>Go</button>
      </div>

      <button
        onClick={() => onPageChange(current + 1)}
        disabled={current === total}
        aria-label="Next page"
      >
        Next page <i className="ti ti-chevron-right" aria-hidden="true" />
      </button>
    </nav>
  );
}

function Modal({ character, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className={`rm-overlay ${character ? "open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {character && (
        <div className="rm-modal">
          <img src={character.image} alt={character.name} />
          <div className="modal-body">
            <div className="modal-name" id="modal-title">{character.name}</div>

            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-val">
                <Badge status={character.status} />
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Species</span>
              <span className="detail-val">{character.species}</span>
            </div>
            {character.type && (
              <div className="detail-row">
                <span className="detail-label">Type</span>
                <span className="detail-val">{character.type}</span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Gender</span>
              <span className="detail-val">{character.gender}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Origin</span>
              <span className="detail-val">{character.origin.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Last seen</span>
              <span className="detail-val">{character.location.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Episodes</span>
              <span className="detail-val">{character.episode.length} episodes</span>
            </div>

            <button className="modal-close-btn" onClick={onClose}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  // State
  const [characters, setCharacters]   = useState([]);
  const [info, setInfo]               = useState(null);
  const [stats, setStats]             = useState({});
  const [page, setPage]               = useState(1);
  const [search, setSearch]           = useState("");
  const [status, setStatus]           = useState("");
  const [species, setSpecies]         = useState("");
  const [gender, setGender]           = useState("");
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(false);
  const [selected, setSelected]       = useState(null);

  const searchTimer = useRef(null);

  // Fetch characters
  const loadPage = useCallback(async (pg, q, st, sp, gn) => {
    setLoading(true);
    setError(false);
    setCharacters([]);
    try {
      const res  = await fetch(buildUrl(pg, q, st, sp, gn));
      const data = await res.json();
      if (!res.ok || !data.results?.length) {
        setError("no-results");
        setInfo(null);
      } else {
        setCharacters(data.results);
        setInfo(data.info);
      }
    } catch {
      setError("network");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch stats (once on mount)
  useEffect(() => {
    (async () => {
      try {
        const [all, alive, dead, unk] = await Promise.all([
          fetch(`${API}`).then(r => r.json()),
          fetch(`${API}?status=alive`).then(r => r.json()),
          fetch(`${API}?status=dead`).then(r => r.json()),
          fetch(`${API}?status=unknown`).then(r => r.json()),
        ]);
        setStats({
          total:   all.info?.count,
          pages:   all.info?.pages,
          alive:   alive.info?.count,
          dead:    dead.info?.count,
          unknown: unk.info?.count,
        });
      } catch {}
    })();
  }, []);

  // Load page when filters / page changes
  useEffect(() => {
    loadPage(page, search, status, species, gender);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, status, species, gender]);

  // Debounced search
  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(1);
      loadPage(1, val, status, species, gender);
    }, 420);
  };

  const handleFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <>
      <style>{css}</style>

      <div className="rm-wrapper">
        {/* Header */}
        <header className="rm-header">
          <div className="header-left">
            <h1>
              <i className="ti ti-planet" aria-hidden="true" />
              Rick &amp; Morty characters
            </h1>
            <p>Browse all characters from the multiverse</p>
          </div>
          
        </header>

        {/* Stats */}
        <div className="rm-stats">
          <StatCard label="Total characters" value={stats.total} />
          <StatCard label="Alive"            value={stats.alive} />
          <StatCard label="Dead"             value={stats.dead} />
          <StatCard label="Unknown"          value={stats.unknown} />
          <StatCard label="Total pages"      value={stats.pages} />
        </div>

        {/* Controls */}
        <div className="rm-controls">
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            aria-label="Search characters"
          />
          <select value={status} onChange={handleFilter(setStatus)} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>
          <select value={species} onChange={handleFilter(setSpecies)} aria-label="Filter by species">
            <option value="">All species</option>
            <option value="Human">Human</option>
            <option value="Alien">Alien</option>
            <option value="Humanoid">Humanoid</option>
            <option value="Robot">Robot</option>
            <option value="Mythological Creature">Mythological</option>
            <option value="Poopybutthole">Poopybutthole</option>
            <option value="Cronenberg">Cronenberg</option>
          </select>
          <select value={gender} onChange={handleFilter(setGender)} aria-label="Filter by gender">
            <option value="">All genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Genderless">Genderless</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>

        {/* Result count */}
        {info && !loading && (
          <p className="result-count">
            Showing {characters.length} of {info.count} characters — page {page} of {info.pages}
          </p>
        )}

        {/* Grid */}
        <div className="rm-grid" role="list">
          {loading && (
            <div className="rm-state">
              <i className="ti ti-loader-2 spinner" aria-hidden="true" />
              Loading characters from the multiverse...
            </div>
          )}

          {!loading && error === "no-results" && (
            <div className="rm-state">
              <i className="ti ti-mood-sad" aria-hidden="true" />
              No characters found.
              <br />Try a different search or filter.
            </div>
          )}

          {!loading && error === "network" && (
            <div className="rm-state">
              <i className="ti ti-wifi-off" aria-hidden="true" />
              Failed to load.
              <br />Check your internet connection.
            </div>
          )}

          {!loading && !error && characters.map((c) => (
            <CharacterCard
              key={c.id}
              character={c}
              onClick={setSelected}
            />
          ))}
        </div>

        {/* Pagination */}
        {!loading && info && (
          <Pagination
            current={page}
            total={info.pages}
            onPageChange={setPage}
          />
        )}

        {/* Footer */}
        
      </div>

      {/* Modal */}
      <Modal character={selected} onClose={() => setSelected(null)} />
      
      {/* Vercel Analytics */}
      <Analytics />
    </>
  );
}
