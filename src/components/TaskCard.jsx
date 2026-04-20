import React from 'react';
import { MdDelete, MdCheckCircle, MdEditCalendar } from 'react-icons/md';
import { formatDate } from '../utils/helpers';

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'Completed';

  const badgeColor = task.priority === 'High' ? 'var(--accent-red)' : 
                     task.priority === 'Medium' ? 'var(--accent-yellow)' : 'var(--accent-green)';

  return (
    <div className={`card ${isOverdue ? 'overdue-task' : ''}`} style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>{task.title}</h3>
        <span className="badge" style={{ backgroundColor: `${badgeColor}20`, color: badgeColor }}>
          {task.priority}
        </span>
      </div>
      
      <div style={styles.details}>
        {task.subject && <span style={styles.contextTag}>{task.subject}</span>}
        {task.topic && <span style={styles.contextTag}>{task.topic}</span>}
        {task.deadline && (
          <span style={{ color: isOverdue ? 'var(--accent-red)' : 'var(--text-muted)', fontSize: '0.85rem' }}>
            <MdEditCalendar style={{ verticalAlign: 'middle', marginRight: '4px' }}/>
            {formatDate(task.deadline)}
          </span>
        )}
      </div>

      <div style={styles.footer}>
        <select 
          value={task.status} 
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          style={styles.statusSelect}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Revision">Revision</option>
        </select>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {task.status !== 'Completed' && (
            <button onClick={() => onStatusChange(task.id, 'Completed')} className="btn btn-secondary" style={{ padding: '0.4rem', color: 'var(--accent-green)'}}>
              <MdCheckCircle size={20} />
            </button>
          )}
          <button onClick={() => onDelete(task.id)} className="btn btn-secondary" style={{ padding: '0.4rem', color: 'var(--accent-red)'}}>
            <MdDelete size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: '600',
    margin: 0
  },
  details: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  contextTag: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.8rem',
    color: 'var(--text-muted)'
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    borderTop: '1px solid var(--panel-border)',
    paddingTop: '1rem'
  },
  statusSelect: {
    backgroundColor: 'transparent',
    border: '1px solid var(--panel-border)',
    color: 'var(--text-main)',
    padding: '0.2rem 0.5rem'
  }
};

export default TaskCard;
