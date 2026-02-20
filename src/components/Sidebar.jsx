import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FolderOpen, Search, Sparkles, Film } from 'lucide-react';
import { useCharacterStore } from '../store/characterStore';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: '대시보드' },
  { to: '/characters', icon: Users, label: '캐릭터' },
  { to: '/assets', icon: FolderOpen, label: '에셋 보관함' },
  { to: '/search', icon: Search, label: '검색 & 필터' },
  { to: '/kling', icon: Film, label: 'Kling AI', highlight: true },
];

export default function Sidebar() {
  const characters = useCharacterStore((s) => s.characters);

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <Sparkles size={18} />
        </div>
        <span>moamoa</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV.map(({ to, icon: Icon, label, highlight }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}${highlight ? ' sidebar-link-highlight' : ''}`}
          >
            <Icon size={16} />
            <span>{label}</span>
            {highlight && <span style={{
              fontSize: 10, fontWeight: 800, padding: '1px 6px',
              borderRadius: 99, background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              color: 'white', marginLeft: 'auto',
            }}>NEW</span>}
          </NavLink>
        ))}
      </nav>

      {/* Character list */}
      {characters.length > 0 && (
        <div className="sidebar-chars">
          <div className="sidebar-section-label">내 캐릭터</div>
          {characters.slice(0, 8).map((c) => (
            <NavLink
              key={c.id}
              to={`/characters?id=${c.id}`}
              className="sidebar-char-item"
            >
              <span className="sidebar-char-emoji">{c.emoji}</span>
              <span>{c.name}</span>
            </NavLink>
          ))}
        </div>
      )}

      <style>{`
        .sidebar {
          position: fixed;
          top: 0; left: 0;
          width: var(--sidebar-w);
          height: 100vh;
          background: var(--bg-surface);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          padding: 20px 12px;
          z-index: 100;
          overflow-y: auto;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px 24px;
          font-size: 20px;
          font-weight: 800;
          background: linear-gradient(135deg, var(--accent-bright), var(--accent2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .sidebar-logo-mark {
          width: 34px; height: 34px;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          color: white;
          -webkit-text-fill-color: white;
          flex-shrink: 0;
        }
        .sidebar-nav { display: flex; flex-direction: column; gap: 2px; }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 500;
          transition: all var(--transition);
        }
        .sidebar-link:hover { background: var(--bg-card-hover); color: var(--text-primary); }
        .sidebar-link.active {
          background: var(--accent-glow);
          color: var(--accent-bright);
          font-weight: 700;
        }
        .sidebar-link-highlight:not(.active) {
          color: var(--accent-bright);
        }
        .sidebar-chars { margin-top: 24px; }
        .sidebar-section-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0 12px 8px;
        }
        .sidebar-char-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          color: var(--text-secondary);
          transition: all var(--transition);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sidebar-char-item:hover { background: var(--bg-card-hover); color: var(--text-primary); }
        .sidebar-char-emoji { font-size: 16px; flex-shrink: 0; }
      `}</style>
    </aside>
  );
}
