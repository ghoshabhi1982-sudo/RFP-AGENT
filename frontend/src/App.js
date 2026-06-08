import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/slices/authSlice';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RFPUpload from './pages/RFPUpload';
import Chat from './pages/Chat';
import Requirements from './pages/Requirements';
import EstimationSheet from './pages/EstimationSheet';
import ProposalDraft from './pages/ProposalDraft';
import ReviewEdit from './pages/ReviewEdit';
import Approval from './pages/Approval';
import Reports from './pages/Reports';

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, [token, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<RFPUpload />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/requirements" element={<Requirements />} />
          <Route path="/estimation" element={<EstimationSheet />} />
          <Route path="/proposal" element={<ProposalDraft />} />
          <Route path="/review" element={<ReviewEdit />} />
          <Route path="/approval" element={<Approval />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
