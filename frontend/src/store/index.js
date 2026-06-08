import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import rfpReducer from './slices/rfpSlice';
import proposalReducer from './slices/proposalSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    rfp: rfpReducer,
    proposal: proposalReducer,
  },
});
