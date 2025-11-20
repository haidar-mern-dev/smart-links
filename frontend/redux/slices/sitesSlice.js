import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { sitesAPI } from "../../services/api";
import { showSuccess, showError } from "../../lib/toast";

const initialState = {
  sites: [],
  loading: false,
  error: null,
  currentSite: null,
};

export const fetchSites = createAsyncThunk(
  "sites/fetchAll",
  async (params, thunkAPI) => {
    try {
      const resp = await sitesAPI.getAll(params);
      return resp.data;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to fetch sites";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchSiteById = createAsyncThunk(
  "sites/fetchById",
  async (id, thunkAPI) => {
    try {
      const resp = await sitesAPI.getById(id);
      return resp.data;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to fetch site";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const createSiteAsync = createAsyncThunk(
  "sites/create",
  async (data, thunkAPI) => {
    try {
      const resp = await sitesAPI.create(data);
      return resp.data;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to create site";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const updateSiteAsync = createAsyncThunk(
  "sites/update",
  async ({ id, data }, thunkAPI) => {
    try {
      const resp = await sitesAPI.update(id, data);
      return resp.data;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to update site";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const deleteSiteAsync = createAsyncThunk(
  "sites/delete",
  async (id, thunkAPI) => {
    try {
      await sitesAPI.delete(id);
      return id;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data ||
        err.message ||
        "Failed to delete site";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const sitesSlice = createSlice({
  name: "sites",
  initialState,
  reducers: {
    fetchSitesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSitesSuccess: (state, action) => {
      state.loading = false;
      state.sites = action.payload;
      state.error = null;
    },
    fetchSitesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addSite: (state, action) => {
      state.sites.unshift(action.payload);
    },
    updateSite: (state, action) => {
      const index = state.sites.findIndex(
        (site) => site.id === action.payload.id
      );
      if (index !== -1) {
        state.sites[index] = action.payload;
      }
    },
    removeSite: (state, action) => {
      state.sites = state.sites.filter((site) => site.id !== action.payload);
    },
    setCurrentSite: (state, action) => {
      state.currentSite = action.payload;
    },
    clearCurrentSite: (state) => {
      state.currentSite = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSites.fulfilled, (state, action) => {
        state.loading = false;
        state.sites = action.payload;
        state.error = null;
      })
      .addCase(fetchSites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch sites";
        try {
          showError(state.error);
        } catch (e) {}
      })

      .addCase(createSiteAsync.fulfilled, (state, action) => {
        const site = action.payload?.site;
        if (site) {
          state.sites.unshift(site);
        }
        try {
          showSuccess("Site created");
        } catch (e) {}
      })
      .addCase(createSiteAsync.rejected, (state, action) => {
        try {
          showError(action.payload || "Failed to create site");
        } catch (e) {}
      })

      .addCase(updateSiteAsync.fulfilled, (state, action) => {
        // action.payload might be the updated site or an object containing it
        const site =
          action.payload?.site || action.payload?.data || action.payload;
        if (site) {
          const idToMatch = site.id ?? site._id ?? null;
          const index = state.sites.findIndex(
            (s) => s.id === idToMatch || s._id === idToMatch
          );
          if (index !== -1) {
            state.sites[index] = site;
          } else {
            // if not found, optionally insert or ignore; we'll insert at front to keep UI consistent
            state.sites.unshift(site);
          }
        }
        try {
          showSuccess("Site updated");
        } catch (e) {}
      })
      .addCase(updateSiteAsync.rejected, (state, action) => {
        try {
          showError(action.payload || "Failed to update site");
        } catch (e) {}
      })

      .addCase(deleteSiteAsync.fulfilled, (state, action) => {
        state.sites = state.sites.filter((s) => s.id !== action.payload);
        try {
          showSuccess("Site deleted");
        } catch (e) {}
      })
      .addCase(deleteSiteAsync.rejected, (state, action) => {
        try {
          showError(action.payload || "Failed to delete site");
        } catch (e) {}
      });
  },
});

export const {
  fetchSitesStart,
  fetchSitesSuccess,
  fetchSitesFailure,
  addSite,
  updateSite,
  removeSite,
  setCurrentSite,
  clearCurrentSite,
} = sitesSlice.actions;

export default sitesSlice.reducer;
