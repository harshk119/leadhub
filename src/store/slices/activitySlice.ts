import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";
type ActivityType =
  | "note"
  | "call"
  | "meeting"
  | "email"
  | "task"
  | "attachment";

export type Activity = {
  id?: number;
  type: ActivityType;
  content: string;
  createdAt?: string;
  user?: string | null;
};

type ActivityState = {
  activities: Activity[];
  loading: boolean;
  error: string | null;
};

const initialState: ActivityState = {
  activities: [],
  loading: false,
  error: null,
};

// 🔁 Thunk: Fetch all activities
export const fetchActivities = createAsyncThunk(
  "activity/fetchActivities",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/activities");

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// ➕ Thunk: Add new activity
export const addActivity = createAsyncThunk(
  "activity/addActivity",
  async (activity: Activity, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activity),
      });
      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// 🧩 Slice
const activitySlice = createSlice({
  name: "activity",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchActivities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.loading = false;
        state.activities = action.payload;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add
      .addCase(addActivity.fulfilled, (state, action) => {
        state.activities.unshift(action.payload); // Add to top of list
      });
  },
});

export default activitySlice.reducer;
