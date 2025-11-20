import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import sitesReducer from "./slices/sitesSlice";
import aiReducer from "./slices/aiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    sites: sitesReducer,
    ai: aiReducer,
  },
});

export default store;
