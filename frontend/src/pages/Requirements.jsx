import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { proposalAPI, rfpAPI } from '../api';

const Badge = ({ label, color }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>{label}</span>
);

export default function Requirements() {
  const [searchParams] = useSearchParams();
  const rfpId = searchParams.get('rfp');
  const [proposal, setProposal] = useState(null);
  const [rfps, setRfps] = useState([]);
  const [selected, setSelected] = useState(rfpId || '');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('functional');

  useEffect(() => {
    rfpAPI.list().then((r) => setRfps(r.data.filter((r) => r.status === 'complete'))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    proposalAPI.getByRfp(selected).then((r) => setProposal(r.data)).catch(() => setProposal(null)).finally(() => setLoading(false));
  }, [selected]);

  const tabs = [
    { key: 'functional', label: 'Functional', icon: '⚙️', data: proposal?.functional_requirements },
    { key: 'technical', label: 'Technical', icon: '🔧', data: proposal?.technical_requirements },
    { key: 'commercial', label: 'Commercial', icon: '💼', data: proposal?.commercial_requirements },
    { key: 'compliance', label: 'Compliance', icon: '🛡️', data: proposal?.compliance_checklist },
  ];

  const activeTab = tabs.find((t) => t.key === tab);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Extracted Requirements</h2>
      <p className="text-gray-500 mb-6">AI-extracted requirements from your RFP document</p>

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

      {loading && <div className="text-center py-12 text-gray-400">Loading requirements...</div>}

      {proposal && !loading && (
        <>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {tabs.map((t) => (
              <div key={t.key} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
                <div className="text-2xl mb-1">{t.icon}</div>
                <p className="text-2xl font-bold text-gray-900">{Array.isArray(t.data) ? t.data.length : '—'}</p>
                <p className="text-xs text-gray-500">{t.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex border-b border-gray-100">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    tab === t.key ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            <div className="p-6">
              {tab === 'compliance' ? (
                <div className="space-y-3">
                  {(proposal.compliance_checklist || []).map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        item.status === 'compliant' ? 'bg-green-500' : item.status === 'partial' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.category}: {item.requirement}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.notes}</p>
                      </div>
                      <Badge
                        label={item.status}
                        color={item.status === 'compliant' ? 'bg-green-100 text-green-700' : item.status === 'partial' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}
                      />
                    </div>
                  ))}
                  <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
                    <p className="text-sm font-semibold text-indigo-900">Compliance Score: {((proposal.compliance_score || 0) * 100).toFixed(0)}%</p>
                    <p className="text-sm text-indigo-700 mt-1">{proposal.compliance_notes}</p>
                  </div>
                </div>
              ) : (
                <ul className="space-y-2">
                  {(activeTab?.data || []).map((req, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                      <span className="text-sm text-gray-700">{req}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
