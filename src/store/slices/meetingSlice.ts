import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";
type Meeting = {
  meeting: string;
  username?: string | null;
};

export interface MeetingState {
  meetings: Meeting[];
  loading: boolean;
  error: string | null;
}

const initialState: MeetingState = {
  meetings: [],
  loading: false,
  error: null,
};

export const addMeeting = createAsyncThunk(
  "meetings/addMeeting",
  async (meetingData: Meeting, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meetingData),
      });

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchMeeting = createAsyncThunk(
  "meetings/fetchMeeting",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/meetings`);

      const data = await res;
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
const meetingSlice = createSlice({
  name: "meetings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMeeting.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.meetings = action.payload;
      })
      .addCase(fetchMeeting.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addMeeting.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.meetings.push(action.payload);
      })
      .addCase(addMeeting.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to add meeting";
      });
  },
});

export default meetingSlice.reducer;
