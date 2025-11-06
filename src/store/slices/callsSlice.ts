import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";
type Call = {
  call: string;
  username?: string | null;
};

export interface CallState {
  calls: Call[];
  loading: boolean;
  error: string | null;
}

const initialState: CallState = {
  calls: [],
  loading: false,
  error: null,
};

export const addCall = createAsyncThunk(
  "calls/addCall",
  async (callData: Call, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(callData),
      });

      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCall = createAsyncThunk(
  "calls/fetchCall",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/calls`);

      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
const callsSlice = createSlice({
  name: "calls",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCall.fulfilled, (state, action) => {
        state.loading = false;
        state.calls = action.payload;
      })
      .addCase(fetchCall.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addCall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addCall.fulfilled, (state, action) => {
        state.loading = false;
        state.calls.push(action.payload);
      })
      .addCase(addCall.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to add calls";
      });
  },
});

export default callsSlice.reducer;
