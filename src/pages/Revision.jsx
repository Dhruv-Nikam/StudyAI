/* eslint-disable no-unused-vars */
import React, { useState, useMemo } from 'react';
import { useStudy } from '../context/StudyContext';
import { useSubjects } from '../hooks';
import { format, addDays, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns';
import { RiCalendarLine, RiRefreshLine, RiBookmarkLine, RiCheckLine } from 'react-icons/ri';
import { toast } from 'react-toastify';

const STATUS_COLORS = {
  'Completed': '#10b981',
  'In Progress': '#3b82f6',
  'Not Started': '#475569',
  'Needs Revision': '#f59e0b',
};

export default function Revision() {
  const { topics, updateTopic, subjects } = useStudy();
  const [selectedStatus, setSelectedStatus] = useState('All');

  const completedTopics = useMemo(() =>
    topics.filter(t => t.status === 'Completed' || t.status === 'Needs Revision'),
    [topics]
  );

  const scheduleRevision = (topicId, daysFromNow = 3) => {
    const revDate = addDays(new Date(), daysFromNow).toISOString();
    updateTopic(topicId, { revisionDate: revDate });
    toast.success(`Revision scheduled for ${format(addDays(new Date(), daysFromNow), 'MMM d')}`);
  };

  const markRevised = (topicId) => {
    updateTopic(topicId, { status: 'Completed', revisionDate: null });
    toast.success('Marked as revised!');
  };

  const upcomingRevisions = useMemo(() =>
    topics
      .filter(t => t.revisionDate)
      .sort((a, b) => new Date(a.revisionDate) - new Date(b.revisionDate)),
    [topics]
  );

  const needsRevision = topics.filter(t => t.status === 'Needs Revision');

  const getRevisionLabel = (date) => {
    const d = new Date(date);
    if (isToday(d)) return { text: 'Today', color: 'var(--accent-red)' };
    if (isTomorrow(d)) return { text: 'Tomorrow', color: 'var(--accent-yellow)' };
    if (isPast(d)) return { text: 'Overdue', color: 'var(--accent-red)' };
    const diff = differenceInDays(d, new Date());
    return { text: `In ${diff} days`, color: 'var(--text-muted)' };
  };

  return (
    <div className="revision-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Revision Planner</h1>
          <p className="page-subtitle">Schedule and track your revision sessions</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="rev-summary">
        <div className="card rev-stat">
          <div className="rev-stat-num" style={{ color: 'var(--accent-yellow)' }}>{needsRevision.length}</div>
          <div className="rev-stat-label">Needs Revision</div>
        </div>
        <div className="card rev-stat">
          <div className="rev-stat-num" style={{ color: 'var(--primary)' }}>{upcomingRevisions.length}</div>
          <div className="rev-stat-label">Scheduled</div>
        </div>
        <div className="card rev-stat">
          <div className="rev-stat-num" style={{ color: 'var(--accent-green)' }}>
            {upcomingRevisions.filter(t => isToday(new Date(t.revisionDate))).length}
          </div>
          <div className="rev-stat-label">Due Today</div>
        </div>
      </div>

      <div className="rev-grid">
        {/* Upcoming Revisions */}
        <div className="card rev-section">
          <h3 className="section-title"><RiCalendarLine /> Upcoming Revisions</h3>
          {upcomingRevisions.length === 0 ? (
            <div className="empty-hint">No revisions scheduled yet. Schedule topics below.</div>
          ) : (
            <div className="rev-list">
              {upcomingRevisions.map(topic => {
                const subject = subjects.find(s => s.id === topic.subjectId);
                const { text, color } = getRevisionLabel(topic.revisionDate);
                return (
                  <div className="rev-item" key={topic.id}>
                    <div className="rev-item-left">
                      <div className="rev-item-name">{topic.name}</div>
                      <div className="rev-item-sub" style={{ color: subject?.color }}>{subject?.name}</div>
                    </div>
                    <div className="rev-item-right">
                      <span className="rev-date-label" style={{ color }}>{text}</span>
                      <span className="rev-date-actual">{format(new Date(topic.revisionDate), 'MMM d')}</span>
                      <button className="icon-btn-sm check" onClick={() => markRevised(topic.id)} title="Mark revised">
                        <RiCheckLine />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Topics to Schedule */}
        <div className="card rev-section">
          <h3 className="section-title"><RiBookmarkLine /> Schedule Revisions</h3>
          <div className="topic-schedule-list">
            {completedTopics.length === 0 && (
              <div className="empty-hint">Complete some topics first to schedule revisions.</div>
            )}
            {completedTopics.map(topic => {
              const subject = subjects.find(s => s.id === topic.subjectId);
              const isScheduled = !!topic.revisionDate;
              return (
                <div className="schedule-item" key={topic.id}>
                  <div className="schedule-item-left">
                    <div className="schedule-dot" style={{ background: STATUS_COLORS[topic.status] }} />
                    <div>
                      <div className="schedule-name">{topic.name}</div>
                      <div className="schedule-subject" style={{ color: subject?.color }}>{subject?.name}</div>
                    </div>
                  </div>
                  <div className="schedule-actions">
                    {isScheduled ? (
                      <span className="scheduled-badge">
                        <RiCalendarLine /> {format(new Date(topic.revisionDate), 'MMM d')}
                      </span>
                    ) : (
                      <div className="schedule-btns">
                        {[1, 3, 7].map(d => (
                          <button key={d} className="btn-days" onClick={() => scheduleRevision(topic.id, d)}>
                            +{d}d
                          </button>
                        ))}
                      </div>
                    )}
                    {isScheduled && (
                      <button className="reschedule-btn" onClick={() => scheduleRevision(topic.id, 3)}>
                        <RiRefreshLine />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .revision-page { display: flex; flex-direction: column; gap: 1.5rem; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
        
        .rev-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
        .rev-stat { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 1.25rem; gap: 0.4rem; }
        .rev-stat-num { font-size: 2rem; font-weight: 800; line-height: 1; }
        .rev-stat-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        
        .rev-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        @media (max-width: 768px) { .rev-grid { grid-template-columns: 1fr; } }
        
        .rev-section { display: flex; flex-direction: column; gap: 1rem; }
        .section-title { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; font-weight: 700; color: var(--text-main); }
        .empty-hint { font-size: 0.85rem; color: var(--text-muted); text-align: center; padding: 1.5rem 0; }
        
        .rev-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .rev-item { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: var(--bg-color); border: 1px solid var(--panel-border); border-radius: var(--radius-sm); }
        .rev-item-left { flex: 1; min-width: 0; }
        .rev-item-name { font-size: 0.875rem; font-weight: 500; }
        .rev-item-sub { font-size: 0.75rem; font-weight: 600; margin-top: 2px; }
        .rev-item-right { display: flex; align-items: center; gap: 0.5rem; }
        .rev-date-label { font-size: 0.75rem; font-weight: 700; }
        .rev-date-actual { font-size: 0.75rem; color: var(--text-muted); }
        .icon-btn-sm { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 6px; font-size: 0.9rem; transition: all 0.2s; }
        .icon-btn-sm.check { color: var(--accent-green); }
        .icon-btn-sm.check:hover { background: rgba(16,185,129,0.15); }
        
        .topic-schedule-list { display: flex; flex-direction: column; gap: 0.5rem; max-height: 400px; overflow-y: auto; }
        .schedule-item { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: var(--bg-color); border: 1px solid var(--panel-border); border-radius: var(--radius-sm); }
        .schedule-item-left { display: flex; align-items: center; gap: 0.6rem; flex: 1; min-width: 0; }
        .schedule-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .schedule-name { font-size: 0.875rem; font-weight: 500; }
        .schedule-subject { font-size: 0.75rem; font-weight: 600; }
        .schedule-actions { display: flex; align-items: center; gap: 0.4rem; }
        .schedule-btns { display: flex; gap: 0.3rem; }
        .btn-days {
          padding: 0.2rem 0.5rem; font-size: 0.7rem; font-weight: 700;
          border: 1px solid var(--panel-border); border-radius: 4px; color: var(--text-muted);
          transition: all 0.2s;
        }
        .btn-days:hover { color: var(--primary); border-color: var(--primary); background: rgba(59,130,246,0.08); }
        .scheduled-badge {
          display: flex; align-items: center; gap: 0.3rem;
          font-size: 0.75rem; font-weight: 600; color: var(--primary);
          background: rgba(59,130,246,0.1); padding: 0.2rem 0.5rem; border-radius: 4px;
        }
        .reschedule-btn { color: var(--text-muted); font-size: 0.9rem; padding: 0.25rem; border-radius: 4px; display: flex; }
        .reschedule-btn:hover { color: var(--text-main); }
      `}</style>
    </div>
  );
}