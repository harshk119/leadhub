// store/slices/lookupValuesSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../../utils/api";

export type LookupValue = {
  id?: number;
  lookupType: string;
  lookupValue: string;
};

type LookupValuesState = {
  lookupValues: LookupValue[];
  dropdownValues: Record<string, LookupValue[]>;
  loading: boolean;
  error: string | null;
};

const initialState: LookupValuesState = {
  lookupValues: [],
  dropdownValues: {},
  loading: false,
  error: null,
};

// -------------------- Thunks --------------------
export const fetchLookupValues = createAsyncThunk(
  "lookupValues/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await authFetch("http://localhost:5000/api/lookup-values");
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch lookup values");
    }
  }
);

export const fetchDropdownValues = createAsyncThunk(
  "lookupValues/fetchDropdown",
  async (lookupType: string, { rejectWithValue }) => {
    try {
      const data = await authFetch(
        `http://localhost:5000/api/lookup-values?type=${encodeURIComponent(
          lookupType
        )}`
      );
      return { lookupType, values: data };
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch dropdown values");
    }
  }
);

export const addLookupValue = createAsyncThunk(
  "lookupValues/add",
  async (lookupValue: LookupValue, { rejectWithValue }) => {
    try {
      return await authFetch("http://localhost:5000/api/lookup-values", {
        method: "POST",
        body: JSON.stringify(lookupValue),
      });
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to add lookup value");
    }
  }
);

export const updateLookupValue = createAsyncThunk(
  "lookupValues/update",
  async (lookupValue: LookupValue, { rejectWithValue }) => {
    try {
      return await authFetch(
        `http://localhost:5000/api/lookup-values/${lookupValue.id}`,
        {
          method: "PUT",
          body: JSON.stringify(lookupValue),
        }
      );
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to update lookup value");
    }
  }
);

export const deleteLookupValue = createAsyncThunk(
  "lookupValues/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await authFetch(`http://localhost:5000/api/lookup-values/${id}`, {
        method: "DELETE",
      });
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to delete lookup value");
    }
  }
);

// -------------------- Slice --------------------
const lookupValuesSlice = createSlice({
  name: "lookupValues",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchLookupValues.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLookupValues.fulfilled, (state, action) => {
        state.loading = false;
        state.lookupValues = action.payload;
      })
      .addCase(fetchLookupValues.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch dropdown
      .addCase(fetchDropdownValues.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDropdownValues.fulfilled, (state, action) => {
        state.loading = false;
        const { lookupType, values } = action.payload;
        state.dropdownValues[lookupType] = values;
      })
      .addCase(fetchDropdownValues.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Add
      .addCase(addLookupValue.fulfilled, (state, action) => {
        state.lookupValues.push(action.payload);
      })
      .addCase(addLookupValue.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Update
      .addCase(updateLookupValue.fulfilled, (state, action) => {
        const index = state.lookupValues.findIndex(
          (lv) => lv.id === action.payload.id
        );
        if (index !== -1) state.lookupValues[index] = action.payload;
      })
      .addCase(updateLookupValue.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Delete
      .addCase(deleteLookupValue.fulfilled, (state, action) => {
        state.lookupValues = state.lookupValues.filter(
          (lv) => lv.id !== action.payload
        );
      })
      .addCase(deleteLookupValue.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export default lookupValuesSlice.reducer;
