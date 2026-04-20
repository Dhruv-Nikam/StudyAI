import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdDelete, MdExpandMore, MdExpandLess, MdAdd } from 'react-icons/md';
import { useSubjects } from '../hooks/useSubjects';
import { getColorFromDifficulty } from '../utils/helpers';

const SubjectCard = ({ subject, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const { topics, addTopic, removeTopic, updateTopicStatus } = useSubjects();
  const subjectTopics = topics.filter(t => t.subjectId === subject.id);

  const { register, handleSubmit, reset } = useForm();

  const handleAddTopic = (data) => {
    if (!data.name) return;
    addTopic({
      ...data,
      subjectId: subject.id,
      status: 'Not Started',
      notes: ''
    });
    reset();
  };

  return (
    <div className="card" style={{ borderLeft: `5px solid ${subject.color}` }}>
      <div style={styles.header}>
        <div style={styles.titleInfo}>
          <h2 style={{ fontSize: '1.25rem' }}>{subject.name}</h2>
          {subject.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{subject.description}</p>}
        </div>
        <div style={styles.actions}>
          <span style={styles.topicCount}>{subjectTopics.length} Topics</span>
          <button className="btn btn-secondary" onClick={() => setExpanded(!expanded)} style={{ padding: '0.25rem' }}>
            {expanded ? <MdExpandLess size={24} /> : <MdExpandMore size={24} />}
          </button>
          <button className="btn btn-secondary" onClick={onDelete} style={{ color: 'var(--accent-red)', padding: '0.25rem' }}>
            <MdDelete size={20} />
          </button>
        </div>
      </div>

      {expanded && (
        <div style={styles.topicsSection} className="fade-in">
          <hr style={styles.hr} />
          
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {subjectTopics.map(topic => (
              <li key={topic.id} style={styles.topicRow}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
                  <strong>{topic.name}</strong>
                  <span className="badge" style={{ backgroundColor: getColorFromDifficulty(topic.difficulty) }}>
                    {topic.difficulty}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <select 
                    value={topic.status} 
                    onChange={(e) => updateTopicStatus(topic.id, e.target.value)}
                    style={{ padding: '0.25rem' }}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Needs Revision">Needs Revision</option>
                  </select>
                  <button className="btn btn-secondary" onClick={() => removeTopic(topic.id)} style={{ padding: '0.2rem' }}>
                    <MdDelete color="var(--accent-red)" size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit(handleAddTopic)} style={styles.addTopicForm}>
            <input 
              {...register('name', { required: true })} 
              placeholder="New topic name..." 
              style={{ flex: 2 }}
            />
            <select {...register('difficulty')} style={{ flex: 1 }}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>
              <MdAdd size={20} /> Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleInfo: {
    flex: 1,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  topicCount: {
    fontSize: '0.85rem',
    color: 'var(--primary)',
    fontWeight: '600',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    padding: '0.2rem 0.6rem',
    borderRadius: '12px'
  },
  topicsSection: {
    marginTop: '1.5rem',
  },
  topicRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 'var(--radius-sm)',
    marginBottom: '0.5rem'
  },
  hr: {
    borderColor: 'var(--panel-border)',
    borderStyle: 'solid',
    borderWidth: '1px 0 0 0',
    marginBottom: '1rem'
  },
  addTopicForm: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
    alignItems: 'center'
  }
};

export default SubjectCard;
