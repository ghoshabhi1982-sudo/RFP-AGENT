import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { uploadRFP, fetchRFPs } from '../store/slices/rfpSlice';
import AgentProgress from '../components/AgentProgress';
import { io } from 'socket.io-client';
import { rfpAPI } from '../api';

const statusColor = { uploaded: 'text-blue-600', processing: 'text-yellow-600', complete: 'text-green-600', error: 'text-red-600' };

export default function RFPUpload() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { uploading, error, list } = useSelector((s) => s.rfp);
  const [jobStatus, setJobStatus] = useState(null);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [currentRfpId, setCurrentRfpId] = useState(null);

  useEffect(() => { dispatch(fetchRFPs()); }, [dispatch]);

  useEffect(() => {
    if (!currentJobId) return;
    const socket = io(process.env.REACT_APP_WS_URL || '');
    socket.emit('subscribe_job', { job_id: currentJobId, rfp_id: currentRfpId });
    socket.on('job_update', (data) => setJobStatus(data));
    return () => socket.disconnect();
  }, [currentJobId, currentRfpId]);

  // When the agent job finishes, persist the proposal and refresh the RFP list
  // so the Requirements dropdown shows the newly completed RFP.
  useEffect(() => {
    if (jobStatus?.status === 'complete' && currentRfpId) {
      rfpAPI.status(currentRfpId).then(() => dispatch(fetchRFPs())).catch(() => {});
    }
  }, [jobStatus?.status, currentRfpId, dispatch]);

  const onDrop = useCallback(async (accepted) => {
    if (!accepted.length) return;
    const formData = new FormData();
    formData.append('file', accepted[0]);
    const res = await dispatch(uploadRFP(formData));
    if (!res.error) {
      setCurrentJobId(res.payload.job_id);
      setCurrentRfpId(res.payload.rfp_id);
    }
  }, [dispatch]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'text/plain': ['.txt'] },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload RFP Document</h2>
      <p className="text-gray-500 mb-8">Upload a PDF, DOCX, or TXT file and the AI agents will automatically process it</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
            } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <div className="text-5xl mb-4">{uploading ? '⏳' : '📤'}</div>
            <p className="text-gray-700 font-semibold">
              {isDragActive ? 'Drop file here' : uploading ? 'Uploading...' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-gray-400 text-sm mt-2">PDF, DOCX, DOC, TXT — up to 50MB</p>
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
          )}

          {jobStatus?.status === 'complete' && (
            <button
              onClick={() => navigate(`/requirements?rfp=${currentRfpId}`)}
              className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              View Requirements →
            </button>
          )}
        </div>

        <div>
          {currentJobId ? (
            <AgentProgress currentStep={jobStatus?.result?.current_step || 'planning'} status={jobStatus?.status || 'running'} />
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Recent Uploads</h3>
              {list.length ? (
                <div className="space-y-3">
                  {list.slice(0, 8).map((rfp) => (
                    <div key={rfp.id} className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{rfp.original_name}</p>
                        <p className="text-xs text-gray-400">{new Date(rfp.created_at).toLocaleString()}</p>
                      </div>
                      <span className={`text-xs font-semibold ml-3 ${statusColor[rfp.status]}`}>{rfp.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No uploads yet</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
