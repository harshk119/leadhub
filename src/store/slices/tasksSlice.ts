import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";
type Task = {
  task: string;
  username?: string | null;
};

export interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
};

export const addTask = createAsyncThunk(
  "tasks/addTask",
  async (taskData: Task, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchTask = createAsyncThunk(
  "tasks/fetchTask",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/tasks`);

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTask.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.push(action.payload);
      })
      .addCase(addTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to add tasks";
      });
  },
});

export default tasksSlice.reducer;
