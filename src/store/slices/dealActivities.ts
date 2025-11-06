// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import { authFetch } from "../../utils/api";

// export type DealActivity = {
//   id?: number;
//   deal_id?: number;
//   type: "note" | "meeting" | "task" | "call" | "email" | "attachment";
//   content?: string;
//   attachment_url?: string;
//   created_by: string;
// };

// type DealActivitiesState = {
//   activities: DealActivity[];
//   loading: boolean;
//   error: string | null;
// };

// const initialState: DealActivitiesState = {
//   activities: [],
//   loading: false,
//   error: null,
// };

// // ✅ Fetch activities (optionally by type)
// export const fetchActivities = createAsyncThunk(
//   "dealActivities/fetchActivities",
//   async (
//     { dealId, type }: { dealId: number; type?: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       let url = `http://localhost:5000/api/deals/${dealId}/activities`;
//       if (type) url += `?type=${type}`;

//       const res = await authFetch(url);
//       return res;
//     } catch (err: any) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// export const fetchAllActivities = createAsyncThunk(
//   "activities/fetchAllActivities",
//   async (dealId: number, { rejectWithValue }) => {
//     try {
//       const url = `http://localhost:5000/api/deals/${dealId}/activities`;
//       const res = await authFetch(url); // use your custom fetch wrapper
//       return res; // must already be parsed JSON
//     } catch (err: any) {
//       return rejectWithValue(err.message || "Failed to fetch activities");
//     }
//   }
// );

// // ✅ Add activity
// // export const addActivity = createAsyncThunk(
// //   "dealActivities/addActivity",
// //   async (
// //     activity: Omit<DealActivity, "id" | "created_by">,
// //     { rejectWithValue }
// //   ) => {
// //     try {
// //       const res = await authFetch(
// //         `http://localhost:5000/api/deals/${activity.deal_id}/activities`,
// //         {
// //           method: "POST",
// //           body: JSON.stringify(activity),
// //         }
// //       );
// //       return res;
// //     } catch (err: any) {
// //       return rejectWithValue(err.message);
// //     }
// //   }
// // );
// // ✅ Add activity (handles JSON + file upload)
// export const addActivity = createAsyncThunk(
//   "dealActivities/addActivity",
//   async (
//     activity: Omit<DealActivity, "id" | "created_by"> & { file?: File },
//     { rejectWithValue }
//   ) => {
//     try {
//       const url = `http://localhost:5000/api/deals/${activity.deal_id}/activities`;

//       let res;

//       if (activity.type === "attachment" && activity.file) {
//         // ⬅️ File upload path
//         const formData = new FormData();
//         formData.append("file", activity.file);
//         formData.append("type", activity.type);
//         formData.append("content", activity.content || "Uploaded file");

//         res = await fetch(url, {
//           method: "POST",
//           body: formData,
//         }).then((r) => r.json());
//       } else {
//         // ⬅️ JSON path
//         res = await authFetch(url, {
//           method: "POST",
//           body: JSON.stringify(activity),
//         });
//       }

//       return res;
//     } catch (err: any) {
//       return rejectWithValue(err.message || "Failed to add activity");
//     }
//   }
// );

// const dealActivitiesSlice = createSlice({
//   name: "dealActivities",
//   initialState,
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       // ✅ fetchActivities
//       .addCase(fetchActivities.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchActivities.fulfilled, (state, action) => {
//         state.loading = false;
//         state.activities = action.payload;
//       })
//       .addCase(fetchActivities.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       })

//       // ✅ addActivity
//       .addCase(addActivity.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(addActivity.fulfilled, (state, action) => {
//         state.loading = false;
//         state.activities.unshift(action.payload); // add to top
//       })
//       .addCase(addActivity.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       });
//   },
// });

// export default dealActivitiesSlice.reducer;

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export type DealActivity = {
  id?: number;
  deal_id?: number;
  type: "note" | "meeting" | "task" | "call" | "email" | "attachment";
  content?: string;
  attachment_url?: string;
  created_by: string;
  date?: string;
  time?: string;
};

type DealActivitiesState = {
  activities: DealActivity[];
  loading: boolean;
  error: string | null;
};

const initialState: DealActivitiesState = {
  activities: [],
  loading: false,
  error: null,
};

// Fetch activities
export const fetchActivities = createAsyncThunk(
  "dealActivities/fetchActivities",
  async (
    { dealId, type }: { dealId: number; type?: string },
    { rejectWithValue }
  ) => {
    try {
      let url = `http://localhost:5000/api/deals/${dealId}/activities`;
      if (type) url += `?type=${type}`;

      const res = await fetch(url, { credentials: "include" });
      const data = await res.json();
      console.log(data);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Add activity (handles optional file)
export const addActivity = createAsyncThunk(
  "dealActivities/addActivity",
  async (
    activity: Omit<DealActivity, "id" | "created_by"> & { file?: File },
    { rejectWithValue }
  ) => {
    try {
      const url = `http://localhost:5000/api/deals/${activity.deal_id}/activities`;
      let resData;

      if (activity.type === "attachment" && activity.file) {
        const formData = new FormData();
        formData.append("file", activity.file);
        formData.append("type", activity.type);
        formData.append("content", activity.content || activity.file.name);

        const res = await fetch(url, {
          method: "POST",
          body: formData,
          credentials: "include",
        });
        resData = await res.json();
        console.log(resData);
      } else {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(activity),
          credentials: "include",
        });
        resData = await res.json();
      }

      return resData;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const dealActivitiesSlice = createSlice({
  name: "dealActivities",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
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

      .addCase(addActivity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.activities.unshift(action.payload);
      })
      .addCase(addActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default dealActivitiesSlice.reducer;
