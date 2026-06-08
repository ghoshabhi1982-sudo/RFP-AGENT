import { useEffect, useState } from 'react';
import { agentAPI, proposalAPI } from '../api';

const Bar = ({ value, max, color }) => (
  <div className="w-full bg-gray-100 rounded-full h-2">
    <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${Math.min((value / max) * 100, 100)}%` }} />
  </div>
);

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    agentAPI.stats().then((r) => setStats(r.data)).catch(() => {});
    proposalAPI.list().then((r) => setProposals(r.data)).catch(() => {});
  }, []);

  const avgConfidence = proposals.length
    ? proposals.reduce((a, p) => a + (p.confidence_score || 0), 0) / proposals.length
    : 0;

  const avgPrice = proposals.filter((p) => p.total_price).length
    ? proposals.filter((p) => p.total_price).reduce((a, p) => a + Number(p.total_price), 0) / proposals.filter((p) => p.total_price).length
    : 0;

  const approvedCount = proposals.filter((p) => p.approval_status === 'approved').length;
  const winRate = proposals.length ? (approvedCount / proposals.length) * 100 : 0;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports & Analytics</h2>
      <p className="text-gray-500 mb-8">Key performance indicators for your RFP pipeline</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total RFPs', value: stats?.total_rfps ?? 0, icon: '📄', color: 'text-indigo-600' },
          { label: 'Proposals', value: stats?.total_proposals ?? 0, icon: '📝', color: 'text-purple-600' },
          { label: 'Approved', value: stats?.approved_proposals ?? 0, icon: '✅', color: 'text-green-600' },
          { label: 'Win Rate', value: `${winRate.toFixed(0)}%`, icon: '🏆', color: 'text-yellow-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="text-2xl mb-2">{s.icon}</div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Quality Metrics</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Avg Confidence Score</span>
                <span className="font-semibold text-indigo-600">{(avgConfidence * 100).toFixed(0)}%</span>
              </div>
              <Bar value={avgConfidence} max={1} color="bg-indigo-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Proposal Win Rate</span>
                <span className="font-semibold text-green-600">{winRate.toFixed(0)}%</span>
              </div>
              <Bar value={winRate} max={100} color="bg-green-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">QA Pass Rate</span>
                <span className="font-semibold text-purple-600">
                  {proposals.length ? `${((proposals.filter((p) => p.qa_passed).length / proposals.length) * 100).toFixed(0)}%` : '0%'}
                </span>
              </div>
              <Bar value={proposals.filter((p) => p.qa_passed).length} max={Math.max(proposals.length, 1)} color="bg-purple-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Financial Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Average Proposal Value</span>
              <span className="font-bold text-gray-900">${avgPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Total Pipeline Value</span>
              <span className="font-bold text-green-700">
                ${proposals.reduce((a, p) => a + Number(p.total_price || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm text-gray-600">Approved Pipeline Value</span>
              <span className="font-bold text-green-700">
                ${proposals.filter((p) => p.approval_status === 'approved').reduce((a, p) => a + Number(p.total_price || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-800 mb-4">All Proposals</h3>
        {proposals.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No proposals yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['RFP Name', 'Status', 'Confidence', 'Price', 'QA', 'Date'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {proposals.map((p) => (
                  <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800 truncate max-w-xs">{p.rfp_name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        p.approval_status === 'approved' ? 'bg-green-100 text-green-700' : p.approval_status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>{p.approval_status || 'pending'}</span>
                    </td>
                    <td className="px-4 py-3 text-indigo-600 font-medium">{p.confidence_score ? `${(p.confidence_score * 100).toFixed(0)}%` : '—'}</td>
                    <td className="px-4 py-3 text-green-700 font-medium">{p.total_price ? `$${Number(p.total_price).toLocaleString()}` : '—'}</td>
                    <td className="px-4 py-3">{p.qa_passed ? '✅' : '❌'}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(p.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
