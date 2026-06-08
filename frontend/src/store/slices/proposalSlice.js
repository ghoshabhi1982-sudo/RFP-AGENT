import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { proposalAPI } from '../../api';

export const fetchProposals = createAsyncThunk('proposal/list', async (_, { rejectWithValue }) => {
  try {
    const res = await proposalAPI.list();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed');
  }
});

export const fetchProposalByRfp = createAsyncThunk('proposal/getByRfp', async (rfpId, { rejectWithValue }) => {
  try {
    const res = await proposalAPI.getByRfp(rfpId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Not found');
  }
});

export const updateProposal = createAsyncThunk('proposal/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await proposalAPI.update(id, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Update failed');
  }
});

export const approveProposal = createAsyncThunk('proposal/approve', async (id, { rejectWithValue }) => {
  try {
    const res = await proposalAPI.approve(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Approval failed');
  }
});

const proposalSlice = createSlice({
  name: 'proposal',
  initialState: { list: [], current: null, loading: false, error: null },
  reducers: {
    setCurrent: (s, a) => { s.current = a.payload; },
    clearError: (s) => { s.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProposals.pending, (s) => { s.loading = true; })
      .addCase(fetchProposals.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchProposals.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchProposalByRfp.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(updateProposal.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(approveProposal.fulfilled, (s, a) => {
        s.current = a.payload;
        const idx = s.list.findIndex((p) => p.id === a.payload.id);
        if (idx !== -1) s.list[idx] = a.payload;
      });
  },
});

export const { setCurrent, clearError } = proposalSlice.actions;
export default proposalSlice.reducer;
