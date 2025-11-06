import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";
type Note = {
  note: string;
  username?: string | null;
};

export interface NotesState {
  notes: Note[];
  loading: boolean;
  error: string | null;
}

const initialState: NotesState = {
  notes: [],
  loading: false,
  error: null,
};

export const addNote = createAsyncThunk(
  "notes/addNote",
  async (noteData: Note, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteData),
      });

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchNote = createAsyncThunk(
  "notes/fetchNote",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/notes");

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
const notesSlice = createSlice({
  name: "notes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNote.fulfilled, (state, action) => {
        state.loading = false;
        state.notes = action.payload;
      })
      .addCase(fetchNote.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addNote.fulfilled, (state, action) => {
        state.loading = false;
        state.notes.push(action.payload);
      })
      .addCase(addNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to add note";
      });
  },
});

export default notesSlice.reducer;
