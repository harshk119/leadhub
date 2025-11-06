// store/slices/lookupsSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";

export type Lookup = {
  id?: number;
  type: string;
};

type LookupState = {
  lookups: Lookup[];
  loading: boolean;
  error: string | null;
};

const initialState: LookupState = {
  lookups: [],
  loading: false,
  error: null,
};

// -------------------- Thunks --------------------
export const fetchLookups = createAsyncThunk(
  "lookups/fetchLookups",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/lookups");
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch lookups");
    }
  }
);

export const addLookup = createAsyncThunk(
  "lookups/addLookup",
  async (lookup: { type: string }, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/lookups", {
        method: "POST",
        body: JSON.stringify(lookup),
      });
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to add lookup");
    }
  }
);

export const updateLookup = createAsyncThunk(
  "lookups/updateLookup",
  async ({ id, type }: { id: number; type: string }, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/lookups/${id}`, {
        method: "PUT",
        body: JSON.stringify({ type }),
      });
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to update lookup");
    }
  }
);

export const deleteLookup = createAsyncThunk(
  "lookups/deleteLookup",
  async (id: number, { rejectWithValue }) => {
    try {
      await authFetch(`http://localhost:5000/api/lookups/${id}`, {
        method: "DELETE",
      });
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to delete lookup");
    }
  }
);

// -------------------- Slice --------------------
const lookupsSlice = createSlice({
  name: "lookups",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchLookups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLookups.fulfilled, (state, action) => {
        state.loading = false;
        state.lookups = action.payload;
      })
      .addCase(fetchLookups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Add
      .addCase(addLookup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addLookup.fulfilled, (state, action) => {
        state.loading = false;
        state.lookups.push(action.payload);
      })
      .addCase(addLookup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update
      .addCase(updateLookup.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.lookups.findIndex(
          (l) => l.id === action.payload.id
        );
        if (index !== -1) state.lookups[index] = action.payload;
      })
      .addCase(updateLookup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Delete
      .addCase(deleteLookup.fulfilled, (state, action) => {
        state.loading = false;
        state.lookups = state.lookups.filter((l) => l.id !== action.payload);
      })
      .addCase(deleteLookup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = lookupsSlice.actions;
export default lookupsSlice.reducer;
