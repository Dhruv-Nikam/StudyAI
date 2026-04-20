/* eslint-disable no-unused-vars */
import React, { useState, useMemo } from 'react';
import { useTasks, useDebounce } from '../hooks';
import { useStudy } from '../context/StudyContext';
import { RiAddLine, RiDeleteBin2Line, RiEditLine, RiCloseLine, RiCheckLine, RiSearch2Line } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { format, isPast } from 'date-fns';

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'In Progress', 'Completed', 'Revision'];
const PRIORITY_COLORS = { High: 'var(--accent-red)', Medium: 'var(--accent-yellow)', Low: 'var(--accent-green)' };
const STATUS_STYLE = {
  Completed: { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
  Pending: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
  'In Progress': { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  Revision: { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6' },
};

function TaskModal({ onClose, onSave, initial, subjects, topics }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    subject: initial?.subject || '',
    topic: initial?.topic || '',
    deadline: initial?.deadline ? initial.deadline.slice(0, 10) : '',
    priority: initial?.priority || 'Medium',
    status: initial?.status || 'Pending',
  });

  const filteredTopics = topics.filter(t => t.subjectId === form.subject);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!form.title.trim()) return toast.error('Task title required');
    if (!form.deadline) return toast.error('Deadline required');
    onSave({ ...form, deadline: new Date(form.deadline).toISOString() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? 'Edit Task' : 'Add Task'}</h3>
          <button onClick={onClose}><RiCloseLine /></button>
        </div>
        <div className="modal-body">
          <label>Title *</label>
          <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Solve 10 tree problems" />
          <label>Subject</label>
          <select value={form.subject} onChange={e => { set('subject', e.target.value); set('topic', ''); }}>
            <option value="">-- Select Subject --</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <label>Topic</label>
          <select value={form.topic} onChange={e => set('topic', e.target.value)} disabled={!form.subject}>
            <option value="">-- Select Topic --</option>
            {filteredTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <label>Deadline *</label>
          <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label>Priority</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}><RiCheckLine /> Save</button>
        </div>
      </div>
    </div>
  );
}

const TABS = ['All', 'Pending', 'Completed', 'Overdue', 'Revision'];

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { subjects, topics } = useStudy();
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const debouncedSearch = useDebounce(search, 300);

  const handleSave = (data) => {
    if (editTask) { updateTask(editTask.id, data); toast.success('Task updated!'); }
    else { addTask(data); toast.success('Task added!'); }
  };

  const handleDelete = (id) => { deleteTask(id); toast.success('Task deleted'); };

  const filteredTasks = useMemo(() => {
    const now = new Date();
    let list = tasks;

    if (tab === 'Pending') list = list.filter(t => t.status === 'Pending');
    else if (tab === 'Completed') list = list.filter(t => t.status === 'Completed');
    else if (tab === 'Overdue') list = list.filter(t => t.status !== 'Completed' && isPast(new Date(t.deadline)));
    else if (tab === 'Revision') list = list.filter(t => t.status === 'Revision');

    if (filterSubject) list = list.filter(t => t.subject === filterSubject);
    if (filterPriority) list = list.filter(t => t.priority === filterPriority);
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      const matchingTopicIds = topics.filter(t => t.name.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q)).map(t => t.id);
      list = list.filter(t => t.title.toLowerCase().includes(q) || matchingTopicIds.includes(t.topic));
    }

    list = [...list].sort((a, b) => {
      if (sortBy === 'deadline') return new Date(a.deadline) - new Date(b.deadline);
      if (sortBy === 'priority') {
        const order = { High: 0, Medium: 1, Low: 2 };
        return order[a.priority] - order[b.priority];
      }
      if (sortBy === 'subject') {
        const sa = subjects.find(s => s.id === a.subject)?.name || '';
        const sb = subjects.find(s => s.id === b.subject)?.name || '';
        return sa.localeCompare(sb);
      }
      return 0;
    });

    return list;
  }, [tasks, tab, filterSubject, filterPriority, debouncedSearch, sortBy, topics, subjects]);

  return (
    <div className="tasks-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">Manage your study tasks</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
          <RiAddLine /> Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="task-tabs">
        {TABS.map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
            <span className="tab-count">
              {t === 'All' ? tasks.length :
                t === 'Pending' ? tasks.filter(x => x.status === 'Pending').length :
                t === 'Completed' ? tasks.filter(x => x.status === 'Completed').length :
                t === 'Overdue' ? tasks.filter(x => x.status !== 'Completed' && isPast(new Date(x.deadline))).length :
                tasks.filter(x => x.status === 'Revision').length}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="task-filters">
        <div className="search-wrap">
          <RiSearch2Line className="search-icon" />
          <input className="search-input" placeholder="Search tasks, topics..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
          <option value="">All Subjects</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priorities</option>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="deadline">Sort: Due Date</option>
          <option value="priority">Sort: Priority</option>
          <option value="subject">Sort: Subject</option>
        </select>
      </div>

      {/* Task Cards */}
      <div className="tasks-grid">
        {filteredTasks.length === 0 && (
          <div className="card empty-state" style={{ gridColumn: '1/-1' }}>No tasks found.</div>
        )}
        {filteredTasks.map(task => {
          const subjectName = subjects.find(s => s.id === task.subject)?.name || '';
          const topicName = topics.find(t => t.id === task.topic)?.name || '';
          const subjectColor = subjects.find(s => s.id === task.subject)?.color || 'var(--primary)';
          const isOverdue = task.status !== 'Completed' && isPast(new Date(task.deadline));
          const sStyle = STATUS_STYLE[task.status] || STATUS_STYLE.Pending;

          return (
            <div className={`task-card card ${isOverdue ? 'overdue-card' : ''}`} key={task.id}>
              <div className="task-card-top">
                <div className="task-priority-line" style={{ background: PRIORITY_COLORS[task.priority] }} />
                <div className="task-card-content">
                  <div className="task-card-title">{task.title}</div>
                  <div className="task-card-meta">
                    {subjectName && <span className="meta-tag" style={{ color: subjectColor, background: `${subjectColor}18` }}>{subjectName}</span>}
                    {topicName && <span className="meta-tag">{topicName}</span>}
                  </div>
                </div>
                <div className="task-card-actions">
                  <button className="icon-btn" onClick={() => { setEditTask(task); setShowModal(true); }}><RiEditLine /></button>
                  <button className="icon-btn danger" onClick={() => handleDelete(task.id)}><RiDeleteBin2Line /></button>
                </div>
              </div>
              <div className="task-card-footer">
                <span className="status-badge" style={{ background: sStyle.bg, color: sStyle.color }}>{task.status}</span>
                <span className={`deadline-text ${isOverdue ? 'overdue' : ''}`}>
                  {isOverdue ? '⚠ ' : ''}Due {format(new Date(task.deadline), 'MMM d, yyyy')}
                </span>
              </div>
              {task.status !== 'Completed' && (
                <button className="complete-btn" onClick={() => updateTask(task.id, { status: 'Completed' })}>
                  <RiCheckLine /> Mark Complete
                </button>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <TaskModal
          initial={editTask}
          subjects={subjects}
          topics={topics}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={handleSave}
        />
      )}

      <style>{`
        .tasks-page { display: flex; flex-direction: column; gap: 1.25rem; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
        
        .task-tabs { display: flex; gap: 0.25rem; border-bottom: 1px solid var(--panel-border); padding-bottom: 0; }
        .tab-btn {
          display: flex; align-items: center; gap: 0.4rem;
          padding: 0.5rem 0.875rem; font-size: 0.875rem; font-weight: 500;
          color: var(--text-muted); border-bottom: 2px solid transparent;
          transition: all 0.2s; margin-bottom: -1px; border-radius: 0;
        }
        .tab-btn:hover { color: var(--text-main); }
        .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); }
        .tab-count {
          font-size: 0.7rem; font-weight: 700; padding: 0.1rem 0.4rem;
          background: rgba(255,255,255,0.08); border-radius: 999px; color: var(--text-muted);
        }
        .tab-btn.active .tab-count { background: rgba(59,130,246,0.15); color: var(--primary); }
        
        .task-filters { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 200px; }
        .search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
        .search-input { width: 100%; padding-left: 2.25rem; }
        .task-filters select { min-width: 140px; }
        
        .tasks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
        
        .task-card { display: flex; flex-direction: column; gap: 0.75rem; padding: 0; overflow: hidden; }
        .task-card.overdue-card { border-color: rgba(239,68,68,0.3); }
        .task-card-top { display: flex; align-items: flex-start; gap: 0; padding: 1rem; }
        .task-priority-line { width: 3px; height: 40px; border-radius: 2px; flex-shrink: 0; margin-right: 0.75rem; margin-top: 2px; }
        .task-card-content { flex: 1; min-width: 0; }
        .task-card-title { font-size: 0.9rem; font-weight: 600; line-height: 1.4; margin-bottom: 0.4rem; }
        .task-card-meta { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .meta-tag { font-size: 0.7rem; font-weight: 600; padding: 0.15rem 0.45rem; border-radius: 4px; background: rgba(255,255,255,0.06); color: var(--text-muted); }
        .task-card-actions { display: flex; gap: 0.25rem; }
        
        .task-card-footer { display: flex; align-items: center; justify-content: space-between; padding: 0 1rem; }
        .status-badge { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 4px; }
        .deadline-text { font-size: 0.75rem; color: var(--text-muted); }
        .deadline-text.overdue { color: var(--accent-red); }
        
        .complete-btn {
          margin: 0 1rem 1rem;
          padding: 0.4rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          color: var(--accent-green);
          border: 1px dashed rgba(16,185,129,0.3);
          display: flex; align-items: center; gap: 0.4rem;
          justify-content: center;
          transition: all 0.2s;
        }
        .complete-btn:hover { background: rgba(16,185,129,0.1); border-style: solid; }
        
        .icon-btn { display: flex; align-items: center; justify-content: center; padding: 0.3rem; border-radius: 6px; color: var(--text-muted); transition: all 0.2s; font-size: 1rem; }
        .icon-btn:hover { color: var(--text-main); background: rgba(255,255,255,0.08); }
        .icon-btn.danger:hover { color: var(--accent-red); background: rgba(239,68,68,0.1); }
        
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
        .modal { background: var(--panel-bg); border: 1px solid var(--panel-border); border-radius: var(--radius-lg); width: 100%; max-width: 480px; display: flex; flex-direction: column; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--panel-border); position: sticky; top: 0; background: var(--panel-bg); z-index: 1; }
        .modal-header h3 { font-size: 1rem; font-weight: 700; }
        .modal-header button { color: var(--text-muted); font-size: 1.25rem; padding: 0.2rem; border-radius: 6px; }
        .modal-header button:hover { color: var(--text-main); }
        .modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .modal-body label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
        .modal-body input, .modal-body select, .modal-body textarea { width: 100%; }
        .modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--panel-border); display: flex; gap: 0.5rem; justify-content: flex-end; position: sticky; bottom: 0; background: var(--panel-bg); }
        
        .empty-state { display: flex; align-items: center; justify-content: center; padding: 3rem; color: var(--text-muted); font-size: 0.9rem; }
      `}</style>
    </div>
  );
}