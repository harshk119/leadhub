import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Dayjs } from "dayjs";
import { authFetch } from "../../utils/api";

export type Deal = {
  id?: number;
  dealOwner: string;
  contactName: string;
  dealName: string;
  phoneNumber: string;
  email: string;
  dealAmount: string;
  currency: string;
  leadSource: string;
  dealCode: string;
  campaign: string;
  dealType: string;
  category: string;
  createDate: Dayjs | null;
  startTime: Dayjs | null;
  probability: string;
  closeDate: Dayjs | null;
  closeTime: Dayjs | null;
  expectedRevenue: string;
  stage: string;
  priority: string;
};

type DealsState = {
  deals: Deal[];
  currentDeal: Deal | null;
  loading: boolean;
  error: string | null;
};

const initialState: DealsState = {
  deals: [],
  currentDeal: null,
  loading: false,
  error: null,
};

export const addDeal = createAsyncThunk(
  "deals/addDeal",
  async (deal: Deal, { rejectWithValue }) => {
    const payload = {
      ...deal,
      createDate: deal.createDate?.toISOString() ?? null,
      closeDate: deal.closeDate?.toISOString() ?? null,
      startTime: deal.startTime?.toISOString() ?? null,
      closeTime: deal.closeTime?.toISOString() ?? null,
    };
    try {
      const res = await authFetch("http://localhost:5000/api/deals", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchDeals = createAsyncThunk(
  "deals/fetchDeals",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/deals");
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
export const fetchDealById = createAsyncThunk(
  "deals/fetchDealById",
  async (id: number, { rejectWithValue }) => {
    try {
      const data = await authFetch(`http://localhost:5000/api/deals/${id}`);
      return data; // already parsed JSON
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteDeals = createAsyncThunk(
  "deals/deleteDeals",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/deals/${id}`, {
        method: "DELETE",
      });

      // Optionally, you can return the deleted ID to update the frontend state
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendDealEmail = createAsyncThunk(
  "deals/sendDealEmail",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await authFetch(
        `http://localhost:5000/api/deals/send-email/${id}`,
        {
          method: "POST",
        }
      );

      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateDeal = createAsyncThunk(
  "deals/updateDeal",
  async (
    { id, dealData }: { id: number; dealData: Deal },
    { rejectWithValue }
  ) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/deals/${id}`, {
        method: "PUT",
        body: JSON.stringify(dealData),
      });

      return res; // res is already parsed JSON from authFetch
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);
const dealsSlice = createSlice({
  name: "deals",
  initialState,
  reducers: {
    clearCurrentDeal: (state) => {
      state.currentDeal = null;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchDeals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeals.fulfilled, (state, action) => {
        state.loading = false;
        state.deals = action.payload;
      })
      .addCase(fetchDeals.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addDeal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addDeal.fulfilled, (state, action) => {
        state.deals.push(action.payload);
      })
      .addCase(addDeal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteDeals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDeals.fulfilled, (state, action) => {
        state.deals = state.deals.filter((deal) => deal.id !== action.payload);
        state.loading = false;
      })
      .addCase(deleteDeals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDeal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDeal.fulfilled, (state, action) => {
        const updatedDeal = action.payload;
        const index = state.deals.findIndex(
          (deal) => deal.id === updatedDeal.id
        );
        if (index !== -1) {
          state.deals[index] = updatedDeal;
        }
        state.loading = false;
      })
      .addCase(updateDeal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchDealById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.currentDeal = null;
      })
      .addCase(fetchDealById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDeal = action.payload;
      })
      .addCase(fetchDealById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.currentDeal = null;
      });
  },
});
export const { clearCurrentDeal } = dealsSlice.actions;
export default dealsSlice.reducer;
