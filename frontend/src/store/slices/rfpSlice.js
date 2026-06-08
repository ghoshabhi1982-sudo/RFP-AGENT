import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { rfpAPI } from '../../api';

export const uploadRFP = createAsyncThunk('rfp/upload', async (formData, { rejectWithValue }) => {
  try {
    const res = await rfpAPI.upload(formData);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Upload failed');
  }
});

export const fetchRFPs = createAsyncThunk('rfp/list', async (_, { rejectWithValue }) => {
  try {
    const res = await rfpAPI.list();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch RFPs');
  }
});

export const checkRFPStatus = createAsyncThunk('rfp/status', async (id, { rejectWithValue }) => {
  try {
    const res = await rfpAPI.status(id);
    return { id, ...res.data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Status check failed');
  }
});

const rfpSlice = createSlice({
  name: 'rfp',
  initialState: { list: [], current: null, uploading: false, loading: false, error: null },
  reducers: {
    setCurrent: (s, a) => { s.current = a.payload; },
    clearError: (s) => { s.error = null; },
    updateStatus: (s, a) => {
      const idx = s.list.findIndex((r) => r.id === a.payload.id);
      if (idx !== -1) s.list[idx] = { ...s.list[idx], ...a.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadRFP.pending, (s) => { s.uploading = true; s.error = null; })
      .addCase(uploadRFP.fulfilled, (s, a) => { s.uploading = false; s.current = a.payload; })
      .addCase(uploadRFP.rejected, (s, a) => { s.uploading = false; s.error = a.payload; })
      .addCase(fetchRFPs.pending, (s) => { s.loading = true; })
      .addCase(fetchRFPs.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchRFPs.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(checkRFPStatus.fulfilled, (s, a) => {
        const idx = s.list.findIndex((r) => r.id === a.payload.id);
        if (idx !== -1) s.list[idx] = { ...s.list[idx], status: a.payload.status };
      });
  },
});

export const { setCurrent, clearError, updateStatus } = rfpSlice.actions;
export default rfpSlice.reducer;
