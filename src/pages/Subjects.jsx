/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { useSubjects } from '../hooks';
import { RiAddLine, RiBookLine, RiDeleteBin2Line, RiEditLine, RiCloseLine, RiCheckLine } from 'react-icons/ri';
import { toast } from 'react-toastify';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#f97316'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const STATUSES = ['Not Started', 'In Progress', 'Completed', 'Needs Revision'];

const STATUS_STYLE = {
  'Completed': { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
  'In Progress': { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  'Not Started': { bg: 'rgba(71,85,105,0.2)', color: '#94a3b8' },
  'Needs Revision': { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
};

function SubjectModal({ onClose, onSave, initial }) {
  const [name, setName] = useState(initial?.name || '');
  const [desc, setDesc] = useState(initial?.description || '');
  const [color, setColor] = useState(initial?.color || COLORS[0]);

  const handleSave = () => {
    if (!name.trim()) return toast.error('Subject name required');
    onSave({ name: name.trim(), description: desc.trim(), color });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? 'Edit Subject' : 'Add Subject'}</h3>
          <button onClick={onClose}><RiCloseLine /></button>
        </div>
        <div className="modal-body">
          <label>Subject Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Data Structures" />
          <label>Description</label>
          <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Brief description..." />
          <label>Color</label>
          <div className="color-picker">
            {COLORS.map(c => (
              <button key={c} className={`color-dot ${color === c ? 'selected' : ''}`}
                style={{ background: c }} onClick={() => setColor(c)} />
            ))}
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

function TopicModal({ subjectId, onClose, onSave, initial }) {
  const [name, setName] = useState(initial?.name || '');
  const [difficulty, setDifficulty] = useState(initial?.difficulty || 'Medium');
  const [status, setStatus] = useState(initial?.status || 'Not Started');
  const [notes, setNotes] = useState(initial?.notes || '');

  const handleSave = () => {
    if (!name.trim()) return toast.error('Topic name required');
    onSave({ name: name.trim(), difficulty, status, notes, subjectId, revisionDate: null });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? 'Edit Topic' : 'Add Topic'}</h3>
          <button onClick={onClose}><RiCloseLine /></button>
        </div>
        <div className="modal-body">
          <label>Topic Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Binary Trees" />
          <label>Difficulty</label>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
          </select>
          <label>Status</label>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <label>Notes</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Any notes..." style={{ resize: 'vertical' }} />
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}><RiCheckLine /> Save</button>
        </div>
      </div>
    </div>
  );
}

export default function Subjects() {
  const { subjects, topics, addSubject, updateSubject, deleteSubject, addTopic, updateTopic, deleteTopic, getTopicsForSubject } = useSubjects();
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [showTopicModal, setShowTopicModal] = useState(null); // subjectId
  const [editTopic, setEditTopic] = useState(null);
  const [expandedSubject, setExpandedSubject] = useState(null);

  const handleAddSubject = (data) => { addSubject(data); toast.success('Subject added!'); };
  const handleEditSubject = (data) => { updateSubject(editSubject.id, data); toast.success('Subject updated!'); };
  const handleDeleteSubject = (id) => { deleteSubject(id); toast.success('Subject deleted'); };
  const handleAddTopic = (data) => { addTopic(data); toast.success('Topic added!'); };
  const handleEditTopic = (data) => { updateTopic(editTopic.id, data); toast.success('Topic updated!'); };
  const handleDeleteTopic = (id) => { deleteTopic(id); toast.success('Topic deleted'); };

  return (
    <div className="subjects-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Subjects</h1>
          <p className="page-subtitle">Manage your subjects and topics</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowSubjectModal(true)}>
          <RiAddLine /> Add Subject
        </button>
      </div>

      <div className="subjects-grid">
        {subjects.length === 0 && (
          <div className="card empty-state" style={{ gridColumn: '1/-1' }}>
            <RiBookLine style={{ fontSize: '2rem', color: 'var(--text-muted)' }} />
            <div>No subjects yet. Add one to get started!</div>
          </div>
        )}
        {subjects.map(subject => {
          const subTopics = getTopicsForSubject(subject.id);
          const completedCount = subTopics.filter(t => t.status === 'Completed').length;
          const isExpanded = expandedSubject === subject.id;

          return (
            <div className="subject-card card" key={subject.id}>
              <div className="subject-card-header">
                <div className="subject-color-bar" style={{ background: subject.color }} />
                <div className="subject-info">
                  <div className="subject-name">{subject.name}</div>
                  {subject.description && <div className="subject-desc">{subject.description}</div>}
                </div>
                <div className="subject-actions">
                  <button className="icon-btn" onClick={() => { setEditSubject(subject); setShowSubjectModal('edit'); }}><RiEditLine /></button>
                  <button className="icon-btn danger" onClick={() => handleDeleteSubject(subject.id)}><RiDeleteBin2Line /></button>
                </div>
              </div>

              <div className="subject-stats">
                <span className="topic-count">{subTopics.length} topics</span>
                <span className="completed-count">{completedCount} done</span>
                <div className="mini-progress">
                  <div className="mini-progress-fill" style={{ width: `${subTopics.length ? (completedCount / subTopics.length * 100) : 0}%`, background: subject.color }} />
                </div>
              </div>

              <button className="expand-btn" onClick={() => setExpandedSubject(isExpanded ? null : subject.id)}>
                {isExpanded ? 'Hide Topics' : `Show Topics (${subTopics.length})`}
              </button>

              {isExpanded && (
                <div className="topics-list fade-in">
                  {subTopics.map(topic => {
                    const sStyle = STATUS_STYLE[topic.status];
                    return (
                      <div className="topic-row" key={topic.id}>
                        <div className="topic-main">
                          <span className="topic-name">{topic.name}</span>
                          <span className="topic-difficulty">{topic.difficulty}</span>
                        </div>
                        <div className="topic-footer">
                          <span className="topic-status-badge" style={{ background: sStyle.bg, color: sStyle.color }}>
                            {topic.status}
                          </span>
                          {topic.notes && <span className="topic-notes-preview">📝 {topic.notes.slice(0, 30)}</span>}
                          <div className="topic-actions">
                            <button className="icon-btn sm" onClick={() => { setEditTopic(topic); setShowTopicModal(subject.id); }}><RiEditLine /></button>
                            <button className="icon-btn sm danger" onClick={() => handleDeleteTopic(topic.id)}><RiDeleteBin2Line /></button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <button className="btn btn-secondary add-topic-btn"
                    onClick={() => { setEditTopic(null); setShowTopicModal(subject.id); }}>
                    <RiAddLine /> Add Topic
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showSubjectModal && (
        <SubjectModal
          initial={showSubjectModal === 'edit' ? editSubject : null}
          onClose={() => { setShowSubjectModal(false); setEditSubject(null); }}
          onSave={showSubjectModal === 'edit' ? handleEditSubject : handleAddSubject}
        />
      )}
      {showTopicModal && (
        <TopicModal
          subjectId={showTopicModal}
          initial={editTopic}
          onClose={() => { setShowTopicModal(null); setEditTopic(null); }}
          onSave={editTopic ? handleEditTopic : handleAddTopic}
        />
      )}

      <style>{`
        .subjects-page { display: flex; flex-direction: column; gap: 1.5rem; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .subjects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }
        
        .subject-card { display: flex; flex-direction: column; gap: 0.75rem; padding: 0; overflow: hidden; }
        .subject-card-header { display: flex; align-items: flex-start; gap: 0.75rem; padding: 1.25rem 1.25rem 0; }
        .subject-color-bar { width: 4px; height: 36px; border-radius: 2px; flex-shrink: 0; margin-top: 2px; }
        .subject-info { flex: 1; min-width: 0; }
        .subject-name { font-weight: 700; font-size: 1rem; }
        .subject-desc { font-size: 0.8rem; color: var(--text-muted); margin-top: 2px; }
        .subject-actions { display: flex; gap: 0.25rem; }
        
        .subject-stats { display: flex; align-items: center; gap: 0.75rem; padding: 0 1.25rem; }
        .topic-count, .completed-count { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        .mini-progress { flex: 1; height: 4px; background: var(--bg-color); border-radius: 2px; overflow: hidden; }
        .mini-progress-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
        
        .expand-btn { margin: 0 1.25rem 1.25rem; padding: 0.4rem 0.75rem; border-radius: var(--radius-sm); font-size: 0.8rem; color: var(--text-muted); border: 1px solid var(--panel-border); text-align: left; transition: all 0.2s; }
        .expand-btn:hover { color: var(--text-main); background: rgba(255,255,255,0.04); }
        
        .topics-list { display: flex; flex-direction: column; gap: 0.5rem; padding: 0 1.25rem 1.25rem; border-top: 1px solid var(--panel-border); padding-top: 1rem; }
        .topic-row { background: var(--bg-color); border: 1px solid var(--panel-border); border-radius: var(--radius-sm); padding: 0.6rem 0.75rem; display: flex; flex-direction: column; gap: 0.4rem; }
        .topic-main { display: flex; justify-content: space-between; align-items: center; }
        .topic-name { font-size: 0.875rem; font-weight: 500; }
        .topic-difficulty { font-size: 0.7rem; color: var(--text-muted); padding: 0.15rem 0.4rem; background: rgba(255,255,255,0.05); border-radius: 4px; }
        .topic-footer { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
        .topic-status-badge { font-size: 0.7rem; font-weight: 600; padding: 0.15rem 0.5rem; border-radius: 4px; }
        .topic-notes-preview { font-size: 0.7rem; color: var(--text-muted); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .topic-actions { display: flex; gap: 0.25rem; margin-left: auto; }
        .add-topic-btn { margin-top: 0.25rem; width: 100%; justify-content: center; font-size: 0.8rem; }
        
        .icon-btn { display: flex; align-items: center; justify-content: center; padding: 0.3rem; border-radius: 6px; color: var(--text-muted); transition: all 0.2s; font-size: 1rem; }
        .icon-btn:hover { color: var(--text-main); background: rgba(255,255,255,0.08); }
        .icon-btn.danger:hover { color: var(--accent-red); background: rgba(239,68,68,0.1); }
        .icon-btn.sm { font-size: 0.85rem; padding: 0.2rem; }
        
        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
        .modal { background: var(--panel-bg); border: 1px solid var(--panel-border); border-radius: var(--radius-lg); width: 100%; max-width: 440px; display: flex; flex-direction: column; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--panel-border); }
        .modal-header h3 { font-size: 1rem; font-weight: 700; }
        .modal-header button { color: var(--text-muted); font-size: 1.25rem; padding: 0.2rem; border-radius: 6px; }
        .modal-header button:hover { color: var(--text-main); }
        .modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .modal-body label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
        .modal-body input, .modal-body select, .modal-body textarea { width: 100%; }
        .modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--panel-border); display: flex; gap: 0.5rem; justify-content: flex-end; }
        .color-picker { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .color-dot { width: 24px; height: 24px; border-radius: 50%; cursor: pointer; transition: transform 0.15s; border: 2px solid transparent; }
        .color-dot:hover { transform: scale(1.2); }
        .color-dot.selected { border-color: white; transform: scale(1.15); }
        
        .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 3rem; color: var(--text-muted); font-size: 0.9rem; }
      `}</style>
    </div>
  );
}