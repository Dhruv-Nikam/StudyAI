/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { generateStudyContent } from '../services/aiService';
// RiFlashcardsLine ko RiStackLine se replace kar diya hai
import { 
  RiRobot2Line, 
  RiFilePaper2Line, 
  RiQuestionLine, 
  RiLoader4Line, 
  RiCheckLine, 
  RiFileCopyLine, 
  RiStackLine 
} from 'react-icons/ri';
import { toast } from 'react-toastify';

const TOOLS = [
  { id: 'summary', icon: RiFilePaper2Line, label: 'Summary', desc: 'Concise topic overview with key points', color: '#3b82f6' },
  { id: 'questions', icon: RiQuestionLine, label: 'Practice Questions', desc: 'Test your understanding with Q&A', color: '#8b5cf6' },
  { id: 'flashcards', icon: RiStackLine, label: 'Flashcards', desc: 'Quick-review cards for memorization', color: '#10b981' },
];

function FlashcardView({ content }) {
  const cards = content.split('---').map(s => s.trim()).filter(Boolean);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[idx];
  const lines = card ? card.split('\n').filter(Boolean) : [];
  const question = lines.find(l => l.startsWith('Q:'))?.replace('Q:', '').trim() || '';
  const answer = lines.find(l => l.startsWith('A:'))?.replace('A:', '').trim() || '';

  return (
    <div className="flashcard-view">
      <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(p => !p)}>
        <div className="card-face front">
          <div className="card-face-label">Question</div>
          <div className="card-face-text">{question}</div>
          <div className="card-hint">Click to reveal answer</div>
        </div>
        <div className="card-face back">
          <div className="card-face-label">Answer</div>
          <div className="card-face-text">{answer}</div>
        </div>
      </div>
      <div className="flashcard-nav">
        <button className="btn btn-secondary" onClick={() => { setIdx(p => Math.max(0, p - 1)); setFlipped(false); }} disabled={idx === 0}>
          ← Prev
        </button>
        <span className="card-counter">{idx + 1} / {cards.length}</span>
        <button className="btn btn-secondary" onClick={() => { setIdx(p => Math.min(cards.length - 1, p + 1)); setFlipped(false); }} disabled={idx === cards.length - 1}>
          Next →
        </button>
      </div>
    </div>
  );
}

export default function AITools() {
  const { subjects, topics } = useStudy();
  const [selectedTool, setSelectedTool] = useState('summary');
  const [topicInput, setTopicInput] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredTopics = topics.filter(t => !selectedSubject || t.subjectId === selectedSubject);

  const handleGenerate = async () => {
    const topic = selectedTopic
      ? topics.find(t => t.id === selectedTopic)?.name
      : topicInput.trim();

    if (!topic) return toast.error('Please enter or select a topic');

    const subject = subjects.find(s => s.id === selectedSubject)?.name || '';
    setLoading(true);
    setResult('');
    try {
      const output = await generateStudyContent(selectedTool, topic, subject);
      setResult(output);
    } catch (_e) {
      toast.error('AI request failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied!');
  };

  return (
    <div className="ai-tools-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Study Assistant</h1>
          <p className="page-subtitle">Generate summaries, questions, and flashcards instantly</p>
        </div>
      </div>

      <div className="ai-layout">
        <div className="ai-left">
          <div className="card tool-picker">
            <h3 className="section-heading">Choose Tool</h3>
            <div className="tools-list">
              {TOOLS.map(tool => (
                <button
                  key={tool.id}
                  className={`tool-option ${selectedTool === tool.id ? 'active' : ''}`}
                  style={{ '--tool-color': tool.color }}
                  onClick={() => { setSelectedTool(tool.id); setResult(''); }}
                >
                  <tool.icon className="tool-option-icon" />
                  <div className="tool-option-text">
                    <span className="tool-option-label">{tool.label}</span>
                    <span className="tool-option-desc">{tool.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card topic-input-card">
            <h3 className="section-heading">Topic</h3>
            <div className="input-group">
              <label>Select from your subjects</label>
              <select value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setSelectedTopic(''); }}>
                <option value="">-- Subject (optional) --</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Select a topic</label>
              <select value={selectedTopic} onChange={e => { setSelectedTopic(e.target.value); setTopicInput(''); }}>
                <option value="">-- Topic (optional) --</option>
                {filteredTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="or-divider">— or type manually —</div>
            <div className="input-group">
              <label>Custom topic</label>
              <input
                placeholder="e.g. Binary Search Trees, Recursion..."
                value={topicInput}
                onChange={e => { setTopicInput(e.target.value); setSelectedTopic(''); }}
              />
            </div>
            <button className="btn btn-primary generate-btn" onClick={handleGenerate} disabled={loading}>
              {loading ? <><RiLoader4Line className="spin" /> Generating...</> : <><RiRobot2Line /> Generate</>}
            </button>
          </div>
        </div>

        <div className="ai-right">
          <div className="card result-card">
            <div className="result-header">
              <h3 className="section-heading" style={{ marginBottom: 0 }}>
                {TOOLS.find(t => t.id === selectedTool)?.label || 'Result'}
              </h3>
              {result && (
                <button className="btn btn-secondary copy-btn" onClick={handleCopy}>
                  {copied ? <><RiCheckLine /> Copied</> : <><RiFileCopyLine /> Copy</>}
                </button>
              )}
            </div>

            {loading && (
              <div className="loading-state">
                <div className="loading-dots">
                  <span /><span /><span />
                </div>
                <div className="loading-text">AI is thinking...</div>
              </div>
            )}

            {!loading && !result && (
              <div className="empty-result">
                <RiRobot2Line className="empty-icon" />
                <div className="empty-title">Ready to help</div>
                <div className="empty-sub">Select a tool and topic, then click Generate</div>
              </div>
            )}

            {!loading && result && selectedTool === 'flashcards' && (
              <FlashcardView content={result} />
            )}

            {!loading && result && selectedTool !== 'flashcards' && (
              <div className="result-content">
                {result.split('\n').map((line, i) => {
                  if (!line.trim()) return <br key={i} />;
                  if (line.match(/^\d+\./)) return <div className="result-numbered" key={i}>{line}</div>;
                  if (line.startsWith('•') || line.startsWith('-')) return <div className="result-bullet" key={i}>{line}</div>;
                  if (line.match(/^#{1,3}\s/)) return <div className="result-heading" key={i}>{line.replace(/^#+\s/, '')}</div>;
                  return <div className="result-para" key={i}>{line}</div>;
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .ai-tools-page { display: flex; flex-direction: column; gap: 1.5rem; }
        .ai-layout { display: grid; grid-template-columns: 320px 1fr; gap: 1rem; align-items: start; }
        .tool-option { cursor: pointer; border: 1px solid var(--panel-border); background: none; width: 100%; text-align: left; }
        .tool-option.active { border-color: var(--tool-color); background: rgba(0,0,0,0.2); }
        .flashcard { perspective: 1000px; height: 200px; width: 100%; position: relative; transform-style: preserve-3d; transition: transform 0.6s; cursor: pointer; }
        .flashcard.flipped { transform: rotateY(180deg); }
        .card-face { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1rem; border-radius: 8px; border: 1px solid #ccc; }
        .card-face.back { transform: rotateY(180deg); background: #f0f7ff; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}