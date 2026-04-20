/* eslint-disable no-unused-vars */
import React, { useMemo } from 'react';
import { useProgress, useTasks } from '../hooks';
import { useStudy } from '../context/StudyContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { RiCheckboxCircleLine, RiTimeLine, RiAlarmWarningLine, RiRefreshLine, RiArrowRightLine } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import { format, isToday, isTomorrow } from 'date-fns';

const STATUS_COLORS = {
  'Completed': '#10b981',
  'In Progress': '#3b82f6',
  'Not Started': '#475569',
  'Needs Revision': '#f59e0b',
};

export default function Dashboard() {
  const { total, completed, pending, overdue, revision, completionPct, subjectProgress, weeklyData } = useProgress();
  const { tasks } = useTasks();
  const { subjects, topics } = useStudy();
  const navigate = useNavigate();

  const upcomingTasks = useMemo(() =>
    tasks
      .filter(t => t.status !== 'Completed')
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5),
    [tasks]
  );

  const topicStatusData = useMemo(() => {
    const counts = { 'Completed': 0, 'In Progress': 0, 'Not Started': 0, 'Needs Revision': 0 };
    topics.forEach(t => { if (counts[t.status] !== undefined) counts[t.status]++; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [topics]);

  const getDeadlineLabel = (date) => {
    const d = new Date(date);
    if (isToday(d)) return { label: 'Today', cls: 'urgent' };
    if (isTomorrow(d)) return { label: 'Tomorrow', cls: 'soon' };
    if (d < new Date()) return { label: 'Overdue', cls: 'overdue' };
    return { label: format(d, 'MMM d'), cls: 'normal' };
  };

  const PRIORITY_COLORS = { High: 'var(--accent-red)', Medium: 'var(--accent-yellow)', Low: 'var(--accent-green)' };

  return (
    <div className="dashboard fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your study progress at a glance</p>
        </div>
        <div className="header-date">{format(new Date(), 'EEEE, MMMM d')}</div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {[
          { label: 'Total Tasks', value: total, icon: RiTimeLine, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Completed', value: completed, icon: RiCheckboxCircleLine, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Pending', value: pending, icon: RiTimeLine, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Overdue', value: overdue, icon: RiAlarmWarningLine, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
          { label: 'Revision', value: revision, icon: RiRefreshLine, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div className="stat-card card" key={label}>
            <div className="stat-icon" style={{ background: bg, color }}><Icon /></div>
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}

        {/* Completion Ring */}
        <div className="stat-card card completion-ring-card">
          <div className="ring-label">Completion</div>
          <div className="ring-wrapper">
            <svg viewBox="0 0 100 100" className="ring-svg">
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--panel-border)" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="40" fill="none"
                stroke="var(--primary)" strokeWidth="8"
                strokeDasharray={`${completionPct * 2.51} 251`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
            </svg>
            <div className="ring-pct">{completionPct}%</div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Weekly Bar Chart */}
        <div className="card chart-card">
          <h3 className="chart-title">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--panel-border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', borderRadius: '8px', color: 'var(--text-main)' }} />
              <Bar dataKey="tasks" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Topic Status Pie */}
        <div className="card chart-card">
          <h3 className="chart-title">Topic Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={topicStatusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {topicStatusData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', borderRadius: '8px', color: 'var(--text-main)' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: 'var(--text-muted)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Subject Progress */}
        <div className="card chart-card subject-progress-card">
          <h3 className="chart-title">Subject Progress</h3>
          <div className="subject-bars">
            {subjectProgress.map(sub => (
              <div key={sub.name} className="subject-bar-row">
                <div className="subject-bar-header">
                  <span className="subject-bar-name">{sub.name}</span>
                  <span className="subject-bar-pct">{sub.pct}%</span>
                </div>
                <div className="subject-bar-track">
                  <div className="subject-bar-fill" style={{ width: `${sub.pct}%`, background: sub.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Tasks */}
      <div className="card upcoming-card">
        <div className="upcoming-header">
          <h3 className="chart-title" style={{ marginBottom: 0 }}>Upcoming Tasks</h3>
          <button className="btn btn-secondary" onClick={() => navigate('/tasks')}>
            View All <RiArrowRightLine />
          </button>
        </div>
        <div className="task-list">
          {upcomingTasks.length === 0 && <div className="empty-state">No pending tasks 🎉</div>}
          {upcomingTasks.map(task => {
            const { label, cls } = getDeadlineLabel(task.deadline);
            const subjectName = subjects.find(s => s.id === task.subject)?.name || '';
            return (
              <div className="task-row" key={task.id}>
                <div className="task-row-left">
                  <span className="priority-dot" style={{ background: PRIORITY_COLORS[task.priority] }} />
                  <div>
                    <div className="task-row-title">{task.title}</div>
                    <div className="task-row-sub">{subjectName}</div>
                  </div>
                </div>
                <span className={`deadline-badge ${cls}`}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .dashboard { display: flex; flex-direction: column; gap: 1.5rem; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .header-date { color: var(--text-muted); font-size: 0.875rem; padding-top: 4px; }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 1rem;
        }
        .stat-card {
          display: flex; flex-direction: column; align-items: center;
          text-align: center; padding: 1.25rem 1rem; gap: 0.5rem;
        }
        .stat-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
        .stat-value { font-size: 1.75rem; font-weight: 800; line-height: 1; }
        .stat-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        .completion-ring-card { gap: 0.25rem; }
        .ring-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        .ring-wrapper { position: relative; width: 70px; height: 70px; }
        .ring-svg { width: 100%; height: 100%; }
        .ring-pct {
          position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
          font-size: 0.875rem; font-weight: 700; color: var(--primary);
        }
        
        .charts-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
        @media (max-width: 1100px) { .charts-row { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 700px) { .charts-row { grid-template-columns: 1fr; } }
        .chart-card { display: flex; flex-direction: column; gap: 1rem; }
        .chart-title { font-size: 0.9rem; font-weight: 700; color: var(--text-main); }
        
        .subject-bars { display: flex; flex-direction: column; gap: 0.75rem; }
        .subject-bar-row { display: flex; flex-direction: column; gap: 0.3rem; }
        .subject-bar-header { display: flex; justify-content: space-between; }
        .subject-bar-name { font-size: 0.8rem; color: var(--text-muted); }
        .subject-bar-pct { font-size: 0.8rem; font-weight: 600; color: var(--text-main); }
        .subject-bar-track { height: 6px; background: var(--bg-color); border-radius: 3px; overflow: hidden; }
        .subject-bar-fill { height: 100%; border-radius: 3px; transition: width 0.8s ease; }
        
        .upcoming-card { display: flex; flex-direction: column; gap: 1rem; }
        .upcoming-header { display: flex; justify-content: space-between; align-items: center; }
        .task-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .task-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.75rem; background: var(--bg-color); border-radius: var(--radius-sm);
          border: 1px solid var(--panel-border);
          transition: background 0.2s;
        }
        .task-row:hover { background: rgba(255,255,255,0.03); }
        .task-row-left { display: flex; align-items: center; gap: 0.75rem; }
        .priority-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .task-row-title { font-size: 0.875rem; font-weight: 500; }
        .task-row-sub { font-size: 0.75rem; color: var(--text-muted); }
        
        .deadline-badge { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 4px; }
        .deadline-badge.urgent { background: rgba(239,68,68,0.15); color: var(--accent-red); }
        .deadline-badge.soon { background: rgba(245,158,11,0.15); color: var(--accent-yellow); }
        .deadline-badge.overdue { background: rgba(239,68,68,0.2); color: var(--accent-red); }
        .deadline-badge.normal { background: rgba(148,163,184,0.1); color: var(--text-muted); }
        
        .empty-state { text-align: center; color: var(--text-muted); padding: 1.5rem; font-size: 0.875rem; }
      `}</style>
    </div>
  );
}