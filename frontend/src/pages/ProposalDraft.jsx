import { useEffect, useState } from 'react';
import { rfpAPI, proposalAPI } from '../api';

export default function ProposalDraft() {
  const [rfps, setRfps] = useState([]);
  const [selected, setSelected] = useState('');
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    rfpAPI.list().then((r) => setRfps(r.data.filter((r) => r.status === 'complete'))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    proposalAPI.getByRfp(selected).then((r) => setProposal(r.data)).catch(() => setProposal(null)).finally(() => setLoading(false));
  }, [selected]);

  const pct = (v) => v ? `${(v * 100).toFixed(0)}%` : '—';
  const money = (v) => v ? `$${Number(v).toLocaleString()}` : '—';

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Proposal Draft</h2>
      <p className="text-gray-500 mb-6">AI-generated proposal document from your RFP</p>

      <div className="mb-6">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Select an RFP...</option>
          {rfps.map((r) => <option key={r.id} value={r.id}>{r.original_name}</option>)}
        </select>
      </div>

      {loading && <div className="text-center py-12 text-gray-400">Loading proposal...</div>}

      {proposal && !loading && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className="text-xs text-gray-500 mb-1">Confidence Score</p>
              <p className="text-2xl font-bold text-indigo-600">{pct(proposal.confidence_score)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className="text-xs text-gray-500 mb-1">Total Price</p>
              <p className="text-2xl font-bold text-green-600">{money(proposal.total_price)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className="text-xs text-gray-500 mb-1">QA Status</p>
              <p className={`text-2xl font-bold ${proposal.qa_passed ? 'text-green-600' : 'text-red-600'}`}>
                {proposal.qa_passed ? 'Passed' : 'Failed'}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {[
                { key: 'overview', label: '📋 Overview' },
                { key: 'solution', label: '🏗️ Solution' },
                { key: 'pricing', label: '💰 Pricing' },
                { key: 'proposal', label: '📄 Full Proposal' },
                { key: 'review', label: '✅ QA Review' },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex-shrink-0 px-5 py-3 text-sm font-medium transition-colors ${
                    tab === t.key ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === 'overview' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Executive Summary</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{proposal.executive_summary || '—'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Plan</h4>
                    <p className="text-sm text-gray-600">{proposal.plan}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Key Differentiators</h4>
                    <ul className="space-y-1">
                      {(proposal.differentiators || []).map((d, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-indigo-500 mt-0.5">✦</span>{d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {tab === 'solution' && (
                <div className="space-y-4">
                  <div><h4 className="font-semibold text-gray-800 mb-2">Solution Approach</h4><p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{proposal.solution_approach}</p></div>
                  <div><h4 className="font-semibold text-gray-800 mb-2">Architecture</h4><p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{proposal.architecture}</p></div>
                  <div><h4 className="font-semibold text-gray-800 mb-2">Methodology</h4><p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{proposal.methodology}</p></div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Effort Estimate</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(proposal.effort_estimate || {}).map(([k, v]) => (
                        <div key={k} className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500 capitalize">{k.replace(/_/g, ' ')}</p>
                          <p className="text-sm font-semibold text-gray-800">{v} weeks</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'pricing' && (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50"><tr><th className="text-left px-4 py-3 text-gray-600 font-medium">Item</th><th className="text-right px-4 py-3 text-gray-600 font-medium">Amount</th></tr></thead>
                      <tbody>
                        {Object.entries(proposal.cost_breakdown || {}).map(([k, v]) => (
                          <tr key={k} className="border-t border-gray-50">
                            <td className="px-4 py-3 text-gray-700 capitalize">{k.replace(/_/g, ' ')}</td>
                            <td className="px-4 py-3 text-right text-gray-800 font-medium">{money(v)}</td>
                          </tr>
                        ))}
                        <tr className="border-t-2 border-gray-200 bg-indigo-50">
                          <td className="px-4 py-3 font-bold text-indigo-900">Total</td>
                          <td className="px-4 py-3 text-right font-bold text-indigo-900">{money(proposal.total_price)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  {proposal.pricing_notes && <p className="text-sm text-gray-500 italic">{proposal.pricing_notes}</p>}
                </div>
              )}

              {tab === 'proposal' && (
                <div className="prose max-w-none">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">{proposal.final_proposal || proposal.proposal_draft}</pre>
                </div>
              )}

              {tab === 'review' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-indigo-600">{pct(proposal.confidence_score)}</p>
                      <p className="text-xs text-gray-500">Confidence</p>
                    </div>
                    <div className={`px-4 py-2 rounded-full text-sm font-semibold ${proposal.qa_passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {proposal.qa_passed ? '✅ QA Passed' : '❌ QA Failed'}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Review Findings</h4>
                    <ul className="space-y-2">
                      {(proposal.review_findings || []).map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                          <span className="text-indigo-500 flex-shrink-0">•</span>{f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
