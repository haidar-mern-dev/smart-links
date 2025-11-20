import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aiAPI } from "../../services/api";
import { showSuccess, showError } from "../../lib/toast";

export const generateDescription = createAsyncThunk(
  "ai/generateDescription",
  async (data, thunkAPI) => {
    try {
      const resp = await aiAPI.generateDescription(data);
      return resp.data;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to generate description";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const initialState = {
  loading: false,
  result: null,
  error: null,
};

const aiSlice = createSlice({
  name: "ai",
  initialState,
  reducers: {
    clearAiError: (state) => {
      state.error = null;
    },
    clearAiResult: (state) => {
      state.result = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateDescription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generateDescription.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
        state.error = null;
        // Optionally show a success toast
        try {
          showSuccess("Description generated");
        } catch (e) {}
      })
      .addCase(generateDescription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to generate description";
        try {
          showError(state.error);
        } catch (e) {}
      });
  },
});

export const { clearAiError, clearAiResult } = aiSlice.actions;
export default aiSlice.reducer;
