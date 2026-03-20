import React, { useState, useRef, useEffect } from 'react';
import { queryGroq } from '../utils/groq';

export default function CopilotChat({ project }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m BuildAtlas Copilot — your AI construction planning assistant. Ask me anything about cost estimation, scheduling, material selection, risk assessment, or construction best practices. I have context on your current project parameters.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      // Build project context for the AI
      const context = {
        building_type: project.building_type,
        area_sqm: project.area_sqm,
        floors: project.floors,
        material: project.material,
        region: project.region,
        budget: `$${project.budget.toLocaleString()}`,
        safety_level: `${project.safety_features}/5`,
        location: `${project.latitude.toFixed(2)}°N, ${project.longitude.toFixed(2)}°E`,
      };

      // Build chat history for context
      const history = messages
        .filter(m => m.role !== 'system')
        .slice(-8)
        .map(m => ({ role: m.role, content: m.content }));

      const response = await queryGroq(msg, context, history);

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response.response },
      ]);
    } catch (e) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `I apologize, but I encountered an error: ${e.message}. Please try again.` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickPrompts = [
    'What material is best for this building?',
    'How can I reduce the project cost?',
    'What are the main risks for this project?',
    'Suggest a safer design approach',
  ];

  return (
    <div>
      <div className="page-header">
        <h2>🤖 AI Copilot</h2>
        <p>Context-aware construction planning assistant powered by Groq LLM</p>
      </div>

      <div className="glass-card">
        <div className="chat-container">
          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="chat-message assistant" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                <span className="spinner" />
                <span style={{ color: 'var(--text-muted)' }}>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick prompts */}
          {messages.length <= 1 && (
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)',
              padding: '0 var(--space-md) var(--space-sm)',
            }}>
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  className="btn btn-secondary btn-sm"
                  onClick={() => { setInput(prompt); }}
                  style={{ fontSize: '0.78rem' }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="chat-input-area">
            <input
              id="copilot-chat-input"
              type="text"
              placeholder="Ask about costs, materials, risks, scheduling..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              id="copilot-send-btn"
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Context indicator */}
      <div style={{
        marginTop: 'var(--space-md)', display: 'flex',
        alignItems: 'center', gap: 'var(--space-sm)',
        fontSize: '0.75rem', color: 'var(--text-muted)',
      }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
        Project context active: {project.building_type} / {project.area_sqm}m² / {project.floors}F / {project.material} / {project.region}
      </div>
    </div>
  );
}
