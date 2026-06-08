import { useEffect, useState } from 'react';
import { rfpAPI, proposalAPI } from '../api';

export default function ReviewEdit() {
  const [rfps, setRfps] = useState([]);
  const [selected, setSelected] = useState('');
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    rfpAPI.list().then((r) => setRfps(r.data.filter((r) => r.status === 'complete'))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    proposalAPI.getByRfp(selected)
      .then((r) => { setProposal(r.data); setDraft(r.data.proposal_draft || ''); })
      .catch(() => setProposal(null))
      .finally(() => setLoading(false));
  }, [selected]);

  const save = async () => {
    if (!proposal) return;
    setSaving(true);
    try {
      await proposalAPI.update(proposal.id, { proposal_draft: draft });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Edit Proposal</h2>
      <p className="text-gray-500 mb-6">Edit the AI-generated proposal before submission</p>

      <div className="flex items-center gap-4 mb-6">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-80 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Select an RFP...</option>
          {rfps.map((r) => <option key={r.id} value={r.id}>{r.original_name}</option>)}
        </select>
        {proposal && (
          <button
            onClick={save}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? <><span className="animate-spin">⟳</span> Saving...</> : saved ? '✅ Saved!' : '💾 Save Changes'}
          </button>
        )}
      </div>

      {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}

      {proposal && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-700">Proposal Draft</span>
                <span className="text-xs text-gray-400">{draft.length} chars</span>
              </div>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={30}
                className="w-full p-5 text-sm text-gray-700 font-mono leading-relaxed resize-none focus:outline-none rounded-b-xl"
                placeholder="Proposal content will appear here..."
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h4 className="font-semibold text-gray-800 mb-3">Proposal Info</h4>
              <dl className="space-y-2 text-sm">
                <div><dt className="text-gray-500">Status</dt><dd className="font-medium capitalize">{proposal.status}</dd></div>
                <div><dt className="text-gray-500">Confidence</dt><dd className="font-medium text-indigo-600">{proposal.confidence_score ? `${(proposal.confidence_score * 100).toFixed(0)}%` : '—'}</dd></div>
                <div><dt className="text-gray-500">Total Price</dt><dd className="font-medium text-green-600">{proposal.total_price ? `$${Number(proposal.total_price).toLocaleString()}` : '—'}</dd></div>
                <div><dt className="text-gray-500">QA</dt><dd className={`font-medium ${proposal.qa_passed ? 'text-green-600' : 'text-red-600'}`}>{proposal.qa_passed ? 'Passed' : 'Failed'}</dd></div>
              </dl>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h4 className="font-semibold text-gray-800 mb-3">Review Findings</h4>
              <ul className="space-y-2">
                {(proposal.review_findings || []).map((f, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <span className="text-indigo-400 flex-shrink-0">•</span>{f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
