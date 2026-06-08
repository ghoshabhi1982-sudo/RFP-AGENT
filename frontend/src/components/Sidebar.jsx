import { NavLink } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/upload', label: 'Upload RFP', icon: '📤' },
  { to: '/chat', label: 'Chat with Agent', icon: '💬' },
  { to: '/requirements', label: 'Requirements', icon: '📋' },
  { to: '/estimation', label: 'Estimation Sheet', icon: '📐' },
  { to: '/proposal', label: 'Proposal Draft', icon: '📝' },
  { to: '/review', label: 'Review & Edit', icon: '✏️' },
  { to: '/approval', label: 'Approval', icon: '✅' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

export default function Sidebar() {
  const dispatch = useDispatch();

  return (
    <aside className="w-64 min-h-screen bg-indigo-900 text-white flex flex-col">
      <div className="p-6 border-b border-indigo-700">
        <h1 className="text-xl font-bold">RFP Agent</h1>
        <p className="text-indigo-300 text-xs mt-1">AI-Powered Proposals</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {nav.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
              }`
            }
          >
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-indigo-700">
        <button
          onClick={() => dispatch(logout())}
          className="w-full text-left px-4 py-2.5 text-sm text-indigo-300 hover:text-white hover:bg-indigo-800 rounded-lg transition-colors"
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
