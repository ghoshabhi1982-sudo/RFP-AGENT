import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProposals, approveProposal } from '../store/slices/proposalSlice';
import { proposalAPI } from '../api';

const statusStyle = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  draft: 'bg-gray-100 text-gray-600',
};

export default function Approval() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((s) => s.proposal);
  const [rejecting, setRejecting] = useState(null);

  useEffect(() => { dispatch(fetchProposals()); }, [dispatch]);

  const handleApprove = async (id) => {
    await dispatch(approveProposal(id));
    dispatch(fetchProposals());
  };

  const handleReject = async (id) => {
    setRejecting(id);
    try {
      await proposalAPI.reject(id);
      dispatch(fetchProposals());
    } finally {
      setRejecting(null);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Approval Queue</h2>
      <p className="text-gray-500 mb-6">Review and approve generated proposals before export</p>

      {loading && <div className="text-center py-12 text-gray-400">Loading proposals...</div>}

      {!loading && list.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">📭</div>
          <p>No proposals to review yet.</p>
        </div>
      )}

      <div className="space-y-4">
        {list.map((p) => (
          <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{p.rfp_name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusStyle[p.approval_status] || statusStyle.draft}`}>
                    {p.approval_status || 'pending'}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-sm text-gray-500 mt-2">
                  <span>Confidence: <strong className="text-indigo-600">{p.confidence_score ? `${(p.confidence_score * 100).toFixed(0)}%` : '—'}</strong></span>
                  <span>Price: <strong className="text-green-600">{p.total_price ? `$${Number(p.total_price).toLocaleString()}` : '—'}</strong></span>
                  <span>QA: <strong className={p.qa_passed ? 'text-green-600' : 'text-red-600'}>{p.qa_passed ? 'Passed' : 'Failed'}</strong></span>
                  <span className="text-gray-400">{new Date(p.created_at).toLocaleDateString()}</span>
                </div>

                {p.executive_summary && (
                  <p className="text-sm text-gray-600 mt-3 line-clamp-2">{p.executive_summary}</p>
                )}
              </div>

              {p.approval_status !== 'approved' && p.approval_status !== 'rejected' && (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleReject(p.id)}
                    disabled={rejecting === p.id}
                    className="px-4 py-2 text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(p.id)}
                    className="px-4 py-2 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    Approve
                  </button>
                </div>
              )}

              {p.approval_status === 'approved' && (
                <div className="flex-shrink-0">
                  <span className="text-green-600 font-medium text-sm">✅ Approved</span>
                  {p.approved_at && <p className="text-xs text-gray-400 mt-0.5">{new Date(p.approved_at).toLocaleString()}</p>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
