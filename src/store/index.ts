import { configureStore } from "@reduxjs/toolkit";
import dealsReducer from "./slices/dealsSlice";
import leadsReducer from "./slices/leadsSlice";
import lookupsReducer from "./slices/lookupsSlice";
import lookupsValuesReducer from "./slices/lookupValueSlices";
import notesReducer from "./slices/notesSlice";
import activityReducer from "./slices/activitySlice";
import meetingReducer from "./slices/meetingSlice";
import tasksReducer from "./slices/tasksSlice";
import callsReducer from "./slices/callsSlice";
import authReducer from "./slices/authSlice";
import dealActivityReducer from "./slices/dealActivities";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    deals: dealsReducer,
    leads: leadsReducer,
    lookups: lookupsReducer,
    lookupValues: lookupsValuesReducer,
    notes: notesReducer,
    activities: activityReducer,
    meetings: meetingReducer,
    tasks: tasksReducer,
    calls: callsReducer,
    dealActivities: dealActivityReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
