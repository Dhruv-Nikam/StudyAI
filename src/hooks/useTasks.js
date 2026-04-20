import { useContext } from 'react';
import { StudyContext } from '../context/StudyContext';
import { generateId } from '../utils/helpers';

export const useTasks = () => {
  const { tasks, setTasks } = useContext(StudyContext);

  const addTask = (taskData) => {
    const newTask = { ...taskData, id: generateId() };
    setTasks([...tasks, newTask]);
  };

  const updateTaskStatus = (taskId, status) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const removeTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const updateTask = (taskId, updatedData) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, ...updatedData } : t));
  };

  return {
    tasks,
    addTask,
    updateTaskStatus,
    updateTask,
    removeTask
  };
};
