import { useContext } from 'react';
import { StudyContext } from '../context/StudyContext';

export const useProgress = () => {
  const { tasks, topics } = useContext(StudyContext);

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = total - completed;
    // Overdue: deadline has passed AND status is not Completed
    const overdue = tasks.filter(t => {
      if (t.status === 'Completed' || !t.deadline) return false;
      return new Date(t.deadline) < new Date();
    }).length;
    const revision = tasks.filter(t => t.status === 'Revision').length;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, pending, overdue, revision, percentage };
  };

  const getTopicStats = () => {
    const total = topics.length;
    const completed = topics.filter(t => t.status === 'Completed').length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percentage };
  };

  return { getTaskStats, getTopicStats };
};
