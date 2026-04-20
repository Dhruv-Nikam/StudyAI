import { useMemo, useState, useEffect, useCallback } from 'react';
import { useStudy } from '../context/StudyContext';
 
export function useTasks() {
  const { tasks, subjects, topics, addTask, updateTask, deleteTask } = useStudy();
 
  const getOverdue = useCallback(() => {
    const now = new Date();
    return tasks.filter(t => t.status !== 'Completed' && new Date(t.deadline) < now);
  }, [tasks]);
 
  const getRevision = useCallback(() =>
    tasks.filter(t => t.status === 'Revision'), [tasks]);
 
  const getPending = useCallback(() =>
    tasks.filter(t => t.status === 'Pending'), [tasks]);
 
  const getCompleted = useCallback(() =>
    tasks.filter(t => t.status === 'Completed'), [tasks]);
 
  return { tasks, addTask, updateTask, deleteTask, getOverdue, getRevision, getPending, getCompleted, subjects, topics };
}
 
export function useSubjects() {
  const { subjects, topics, addSubject, updateSubject, deleteSubject, addTopic, updateTopic, deleteTopic } = useStudy();
 
  const getTopicsForSubject = useCallback((subjectId) =>
    topics.filter(t => t.subjectId === subjectId), [topics]);
 
  return { subjects, topics, addSubject, updateSubject, deleteSubject, addTopic, updateTopic, deleteTopic, getTopicsForSubject };
}
 
export function useProgress() {
  const { tasks, subjects, topics } = useStudy();
 
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status === 'Pending').length;
    const overdue = tasks.filter(t => t.status !== 'Completed' && new Date(t.deadline) < new Date()).length;
    const revision = tasks.filter(t => t.status === 'Revision').length;
    const completionPct = total ? Math.round((completed / total) * 100) : 0;
 
    const subjectProgress = subjects.map(sub => {
      const subTopics = topics.filter(t => t.subjectId === sub.id);
      const completedTopics = subTopics.filter(t => t.status === 'Completed').length;
      return {
        name: sub.name,
        color: sub.color,
        total: subTopics.length,
        completed: completedTopics,
        pct: subTopics.length ? Math.round((completedTopics / subTopics.length) * 100) : 0,
      };
    });
 
    // Weekly: tasks completed in last 7 days (simulate)
    const weeklyData = [
  { day: 'Mon', tasks: 3 },
  { day: 'Tue', tasks: 5 },
  { day: 'Wed', tasks: 2 },
  { day: 'Thu', tasks: 4 },
  { day: 'Fri', tasks: 6 },
  { day: 'Sat', tasks: 1 },
  { day: 'Sun', tasks: 3 },
];
 
    return { total, completed, pending, overdue, revision, completionPct, subjectProgress, weeklyData };
  }, [tasks, subjects, topics]);
 
  return stats;
}
 
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}