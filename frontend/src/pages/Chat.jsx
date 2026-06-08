import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { agentAPI } from '../api';
import { rfpAPI } from '../api';

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I can answer questions about your uploaded RFP documents. Select an RFP and ask me anything.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [rfps, setRfps] = useState([]);
  const [selectedRfp, setSelectedRfp] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    rfpAPI.list().then((r) => setRfps(r.data.filter((r) => r.status === 'complete'))).catch(() => {});
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || !selectedRfp || loading) return;
    const question = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: question }]);
    setLoading(true);
    try {
      const res = await agentAPI.chat({ rfp_id: selectedRfp, question });
      setMessages((m) => [...m, { role: 'assistant', content: res.data.answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    'What are the key requirements in this RFP?',
    'What is the submission deadline?',
    'What deliverables are expected?',
    'Summarize the evaluation criteria.',
  ];

  return (
    <div className="flex flex-col h-screen p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Chat with RFP Agent</h2>

      <div className="mb-4">
        <select
          value={selectedRfp}
          onChange={(e) => setSelectedRfp(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Select an RFP document...</option>
          {rfps.map((r) => (
            <option key={r.id} value={r.id}>{r.original_name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-2xl px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'bg-indigo-600 text-white rounded-br-sm'
                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-500 px-4 py-3 rounded-2xl rounded-bl-sm text-sm flex items-center gap-2">
              <span className="animate-spin">⟳</span> Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {!selectedRfp && (
        <div className="mb-4 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} onClick={() => setInput(s)} className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          disabled={!selectedRfp || loading}
          placeholder={selectedRfp ? 'Ask anything about this RFP...' : 'Select an RFP to start chatting'}
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
        />
        <button
          onClick={send}
          disabled={!input.trim() || !selectedRfp || loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
