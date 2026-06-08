import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { agentAPI } from '../api';

const StatCard = ({ label, value, color, icon }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${color}`}>{value ?? '—'}</p>
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  </div>
);

const statusColor = { uploaded: 'bg-blue-100 text-blue-700', processing: 'bg-yellow-100 text-yellow-700', complete: 'bg-green-100 text-green-700', error: 'bg-red-100 text-red-700' };

export default function Dashboard() {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    agentAPI.stats().then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name || 'User'}</h2>
        <p className="text-gray-500 mt-1">Here's an overview of your RFP pipeline</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard label="Total RFPs" value={stats?.total_rfps} color="text-indigo-600" icon="📄" />
        <StatCard label="Proposals Generated" value={stats?.total_proposals} color="text-purple-600" icon="📝" />
        <StatCard label="Approved Proposals" value={stats?.approved_proposals} color="text-green-600" icon="✅" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Recent RFPs</h3>
          {stats?.recent_rfps?.length ? (
            <div className="space-y-3">
              {stats.recent_rfps.map((rfp) => (
                <div key={rfp.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{rfp.original_name}</p>
                    <p className="text-xs text-gray-400">{new Date(rfp.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[rfp.status] || 'bg-gray-100 text-gray-600'}`}>
                    {rfp.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No RFPs yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: '/upload', icon: '📤', label: 'Upload RFP', desc: 'Start new proposal' },
              { to: '/chat', icon: '💬', label: 'Chat', desc: 'Ask about your RFP' },
              { to: '/proposal', icon: '📝', label: 'View Proposals', desc: 'Review drafts' },
              { to: '/reports', icon: '📈', label: 'Reports', desc: 'Analytics & KPIs' },
            ].map(({ to, icon, label, desc }) => (
              <Link key={to} to={to} className="p-4 border border-gray-100 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all group">
                <div className="text-2xl mb-2">{icon}</div>
                <p className="text-sm font-semibold text-gray-800 group-hover:text-indigo-700">{label}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-6">
        <h3 className="font-semibold text-indigo-900 mb-3">Agent Pipeline Overview</h3>
        <div className="flex flex-wrap gap-2">
          {['Planner', 'RFP Parser', 'Requirement Extractor', 'Compliance', 'Solution Design', 'Pricing', 'Proposal Generator', 'Review & QA'].map((agent, i) => (
            <div key={agent} className="flex items-center gap-1">
              <span className="bg-indigo-700 text-white text-xs px-3 py-1.5 rounded-full font-medium">{i + 1}. {agent}</span>
              {i < 7 && <span className="text-indigo-400">→</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
