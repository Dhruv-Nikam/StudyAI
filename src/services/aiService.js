const AI_API = 'https://api.anthropic.com/v1/messages';

export async function generateStudyContent(type, topic, subject = '') {
  const prompts = {
    summary: `Give a concise, clear study summary of "${topic}"${subject ? ` in ${subject}` : ''}. Use bullet points. Max 200 words.`,
    questions: `Generate 5 practice questions for "${topic}"${subject ? ` in ${subject}` : ''}. Number them. Include difficulty level (Easy/Medium/Hard).`,
    flashcards: `Create 5 flashcards for "${topic}"${subject ? ` in ${subject}` : ''}. Format as:\nQ: [question]\nA: [answer]\n\nSeparate each card with ---`,
  };

  const res = await fetch(AI_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompts[type] }],
    }),
  });

  if (!res.ok) throw new Error('AI API failed');
  const data = await res.json();
  return data.content?.map(b => b.text || '').join('') || '';
}