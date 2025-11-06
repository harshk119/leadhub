import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { Dayjs } from "dayjs";
import { authFetch } from "../../utils/api";
export type Lead = {
  id?: number;
  name: string;
  email: string;
  role: string;
  lead: string;
  phoneNumber: string;
  contactName: string;
  companyName: string;
  createDate: Dayjs | null;
  image?: string | File;
};
type LeadsState = {
  leads: Lead[];
  loading: boolean;
  error: string | null;
};

const initialState: LeadsState = {
  leads: [],
  loading: false,
  error: null,
};

export const addLead = createAsyncThunk(
  "leads/addLead",
  async (lead: Lead, { rejectWithValue }) => {
    const payload = {
      ...lead,
      createDate: lead.createDate?.toISOString() ?? null,
    };
    try {
      const res = await authFetch("http://localhost:5000/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// export const uploadLeadImage = createAsyncThunk(
//   "leads/uploadLeadImage",
//   async (file: File, { rejectWithValue }) => {
//     try {
//       const formData = new FormData();
//       formData.append("image", file);
//       const res = await authFetch("http://localhost:5000/api/leads/upload", {
//         method: "POST",
//         body: formData,
//       });

//       return res;
//     } catch (err: any) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

export const uploadLeadImage = createAsyncThunk(
  "leads/uploadLeadImage",
  async (file: File, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await authFetch("http://localhost:5000/api/leads/upload", {
        method: "POST",
        body: formData,
      });

      return res; // will contain { filename }
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchLeads = createAsyncThunk(
  "leads/fetchLeads",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authFetch("http://localhost:5000/api/leads");
      return res;
    } catch (err: any) {
      rejectWithValue(err.message);
    }
  }
);

export const updateLead = createAsyncThunk(
  "leads/updateLead",
  async (
    { id, leadData }: { id: number; leadData: Lead },
    { rejectWithValue }
  ) => {
    try {
      const response = await authFetch(
        `http://localhost:5000/api/leads/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(leadData),
        }
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Failed to update lead");
    }
  }
);

export const deleteLeads = createAsyncThunk(
  "leads/deleteLeads",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/leads/${id}`, {
        method: "DELETE",
      });

      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendEmail = createAsyncThunk(
  "leads/sendEmail",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await authFetch(
        `http://localhost:5000/api/leads/send-email/${id}`,
        {
          method: "POST",
        }
      );

      return await res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const leadsSlice = createSlice({
  name: "leads",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.leads = action.payload;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = true;
        state.error = action.payload as string;
      })
      .addCase(addLead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addLead.fulfilled, (state, action) => {
        state.loading = false;
        state.leads.push(action.payload);
      })
      .addCase(addLead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateLead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateLead.fulfilled, (state, action) => {
        const updateLead = action.payload;
        const index = state.leads.findIndex(
          (lead) => lead.id === updateLead.id
        );
        if (index !== -1) {
          state.leads[index] = updateLead;
        }
        state.loading = false;
      })
      .addCase(updateLead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteLeads.fulfilled, (state, action) => {
        state.leads = state.leads.filter((lead) => lead.id !== action.payload);
        state.loading = false;
      })
      .addCase(deleteLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});
export default leadsSlice.reducer;
