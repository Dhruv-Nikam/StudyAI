import { useContext } from 'react';
import { StudyContext } from '../context/StudyContext';
import { generateId } from '../utils/helpers';

export const useSubjects = () => {
  const { subjects, setSubjects, topics, setTopics } = useContext(StudyContext);

  const addSubject = (subjectData) => {
    const newSubject = { ...subjectData, id: generateId() };
    setSubjects([...subjects, newSubject]);
  };

  const removeSubject = (subjectId) => {
    setSubjects(subjects.filter(s => s.id !== subjectId));
    setTopics(topics.filter(t => t.subjectId !== subjectId));
  };

  const addTopic = (topicData) => {
    const newTopic = { ...topicData, id: generateId() };
    setTopics([...topics, newTopic]);
  };

  const updateTopicStatus = (topicId, status) => {
    setTopics(topics.map(t => t.id === topicId ? { ...t, status } : t));
  };

  const removeTopic = (topicId) => {
    setTopics(topics.filter(t => t.id !== topicId));
  };

  return {
    subjects,
    topics,
    addSubject,
    removeSubject,
    addTopic,
    updateTopicStatus,
    removeTopic
  };
};
