import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../slices/authSlice';
import { injectStore } from '../utils/axiosInstance';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

injectStore(store);
export default store;