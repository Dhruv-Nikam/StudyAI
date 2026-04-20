import React, { createContext, useContext, useState, useEffect } from 'react';

const StudyContext = createContext(null);

const INITIAL_SUBJECTS = [
  { id: 's1', name: 'Data Structures', description: 'Arrays, Trees, Graphs', color: '#3b82f6' },
  { id: 's2', name: 'Algorithms', description: 'Sorting, DP, Greedy', color: '#8b5cf6' },
  { id: 's3', name: 'Mathematics', description: 'Calculus, Linear Algebra', color: '#10b981' },
];

const INITIAL_TOPICS = [
  { id: 't1', subjectId: 's1', name: 'Binary Trees', difficulty: 'Medium', status: 'Completed', notes: 'Review traversals', revisionDate: null },
  { id: 't2', subjectId: 's1', name: 'Graph BFS/DFS', difficulty: 'Hard', status: 'In Progress', notes: '', revisionDate: null },
  { id: 't3', subjectId: 's2', name: 'Dynamic Programming', difficulty: 'Hard', status: 'Not Started', notes: '', revisionDate: null },
  { id: 't4', subjectId: 's2', name: 'Sorting Algorithms', difficulty: 'Easy', status: 'Completed', notes: 'Done all variants', revisionDate: null },
  { id: 't5', subjectId: 's3', name: 'Matrix Operations', difficulty: 'Medium', status: 'Needs Revision', notes: '', revisionDate: null },
];

const INITIAL_TASKS = [
  { id: 'task1', title: 'Solve 10 Binary Tree problems', subject: 's1', topic: 't1', deadline: new Date(Date.now() + 2 * 86400000).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'task2', title: 'Watch DP lecture series', subject: 's2', topic: 't3', deadline: new Date(Date.now() + 5 * 86400000).toISOString(), priority: 'Medium', status: 'Pending' },
  { id: 'task3', title: 'Revise Sorting Algorithms', subject: 's2', topic: 't4', deadline: new Date(Date.now() - 1 * 86400000).toISOString(), priority: 'Low', status: 'Completed' },
  { id: 'task4', title: 'Graph BFS practice', subject: 's1', topic: 't2', deadline: new Date(Date.now() + 1 * 86400000).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'task5', title: 'Matrix multiplication exercises', subject: 's3', topic: 't5', deadline: new Date(Date.now() - 2 * 86400000).toISOString(), priority: 'Medium', status: 'Pending' },
];

export function StudyProvider({ children }) {
  const [subjects, setSubjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem('subjects')) || INITIAL_SUBJECTS; } catch { return INITIAL_SUBJECTS; }
  });
  const [topics, setTopics] = useState(() => {
    try { return JSON.parse(localStorage.getItem('topics')) || INITIAL_TOPICS; } catch { return INITIAL_TOPICS; }
  });
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tasks')) || INITIAL_TASKS; } catch { return INITIAL_TASKS; }
  });

  useEffect(() => { localStorage.setItem('subjects', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('topics', JSON.stringify(topics)); }, [topics]);
  useEffect(() => { localStorage.setItem('tasks', JSON.stringify(tasks)); }, [tasks]);

  const addSubject = (sub) => setSubjects(p => [...p, { ...sub, id: 's' + Date.now() }]);
  const updateSubject = (id, data) => setSubjects(p => p.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteSubject = (id) => {
    setSubjects(p => p.filter(s => s.id !== id));
    setTopics(p => p.filter(t => t.subjectId !== id));
    setTasks(p => p.filter(t => t.subject !== id));
  };

  const addTopic = (topic) => setTopics(p => [...p, { ...topic, id: 't' + Date.now() }]);
  const updateTopic = (id, data) => setTopics(p => p.map(t => t.id === id ? { ...t, ...data } : t));
  const deleteTopic = (id) => setTopics(p => p.filter(t => t.id !== id));

  const addTask = (task) => setTasks(p => [...p, { ...task, id: 'task' + Date.now() }]);
  const updateTask = (id, data) => setTasks(p => p.map(t => t.id === id ? { ...t, ...data } : t));
  const deleteTask = (id) => setTasks(p => p.filter(t => t.id !== id));

  return (
    <StudyContext.Provider value={{
      subjects, topics, tasks,
      addSubject, updateSubject, deleteSubject,
      addTopic, updateTopic, deleteTopic,
      addTask, updateTask, deleteTask,
    }}>
      {children}
    </StudyContext.Provider>
  );
}

export const useStudy = () => {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
};