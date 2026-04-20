/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  RiDashboardLine, RiBookOpenLine, RiTaskLine,
  RiCalendarCheckLine, RiRobot2Line, RiMenuFoldLine, RiMenuUnfoldLine
} from 'react-icons/ri';

const NAV = [
  { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { to: '/subjects', icon: RiBookOpenLine, label: 'Subjects' },
  { to: '/tasks', icon: RiTaskLine, label: 'Tasks' },
  { to: '/revision', icon: RiCalendarCheckLine, label: 'Revision' },
  { to: '/ai-tools', icon: RiRobot2Line, label: 'AI Tools' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <div className="sidebar-brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-text">StudyAI</span>
          </div>
        )}
        <button className="collapse-btn" onClick={() => setCollapsed(p => !p)}>
          {collapsed ? <RiMenuUnfoldLine /> : <RiMenuFoldLine />}
        </button>
      </div>

      <nav className="sidebar-nav">
      {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={collapsed ? label : ''}
          >
            <Icon className="nav-icon" />
            {!collapsed && <span className="nav-label">{label}</span>}
            {!collapsed && location.pathname === to && <span className="nav-active-dot" />}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-footer-text">AI Study Companion</div>
          <div className="sidebar-footer-sub">v1.0</div>
        </div>
      )}

      <style>{`
        .sidebar {
          width: 220px;
          min-height: 100vh;
          background: var(--panel-bg);
          border-right: 1px solid var(--panel-border);
          display: flex;
          flex-direction: column;
          transition: width 0.25s ease;
          overflow: hidden;
          flex-shrink: 0;
          position: relative;
          z-index: 10;
        }
        .sidebar.collapsed { width: 60px; }

        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1rem;
          border-bottom: 1px solid var(--panel-border);
          min-height: 64px;
        }
        .sidebar.collapsed .sidebar-header { justify-content: center; }

        .sidebar-brand { display: flex; align-items: center; gap: 0.5rem; }
        .brand-icon { font-size: 1.3rem; }
        .brand-text {
          font-size: 1.1rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          white-space: nowrap;
        }

        .collapse-btn {
          color: var(--text-muted);
          font-size: 1.1rem;
          padding: 0.25rem;
          border-radius: var(--radius-sm);
          transition: color 0.2s, background 0.2s;
        }
        .collapse-btn:hover { color: var(--text-main); background: rgba(255,255,255,0.06); }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.75rem;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
          position: relative;
          white-space: nowrap;
          text-decoration: none;
        }
        .nav-item:hover { color: var(--text-main); background: rgba(255,255,255,0.05); }
        .nav-item.active {
          color: var(--primary);
          background: rgba(59, 130, 246, 0.12);
        }
        .sidebar.collapsed .nav-item { justify-content: center; padding: 0.65rem; }

        .nav-icon { font-size: 1.1rem; flex-shrink: 0; }
        .nav-label { flex: 1; }
        .nav-active-dot {
          width: 6px; height: 6px;
          background: var(--primary);
          border-radius: 50%;
          margin-left: auto;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid var(--panel-border);
        }
        .sidebar-footer-text { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        .sidebar-footer-sub { font-size: 0.65rem; color: var(--panel-border); margin-top: 2px; }
      `}</style>
    </aside>
  );
}