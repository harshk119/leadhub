// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import { jwtDecode } from "jwt-decode";
// import { authFetch } from "../../utils/api";
// type TokenPayload = { exp: number };

// const validateToken = (token: string | null): boolean => {
//   if (!token) return false;
//   try {
//     const { exp } = jwtDecode<TokenPayload>(token);
//     return Date.now() < exp * 1000;
//   } catch {
//     return false;
//   }
// };

// // ========== TYPES ==========
// type User = {
//   id?: number;
//   name: string;
//   email: string;
// };

// export interface AuthState {
//   user: User | null;
//   token: string | null;
//   isAuthenticated: boolean;

//   // OTP
//   otps: { email: string; otp?: string | null; verified?: boolean }[];
//   otpLoading: boolean;
//   otpError: string | null;

//   // Registration
//   registerLoading: boolean;
//   registerError: string | null;

//   // Login
//   loginLoading: boolean;
//   loginError: string | null;
// }

// // ========== SAFE INITIAL STATE ==========
// let savedUser: User | null = null;
// try {
//   savedUser = JSON.parse(localStorage.getItem("user") || "null");
// } catch {
//   savedUser = null;
// }

// const token = localStorage.getItem("token");

// const initialState: AuthState = {
//   user: savedUser,
//   token: token,
//   isAuthenticated: validateToken(token),

//   otps: [],
//   otpLoading: false,
//   otpError: null,

//   registerLoading: false,
//   registerError: null,

//   loginLoading: false,
//   loginError: null,
// };

// // ========== THUNKS ==========

// // Send OTP
// export const sendOtp = createAsyncThunk(
//   "auth/sendOtp",
//   async (emailData: { email: string }, { rejectWithValue }) => {
//     try {
//       const res = await authFetch("http://localhost:5000/api/auth/send-otp", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(emailData),
//       });

//       return await res;
//     } catch (err: any) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // Verify OTP & Register
// export const verifyOTP_And_Register = createAsyncThunk(
//   "auth/verifyOTP_And_Register",
//   async (
//     data: { email: string; otp: string; name: string; password: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const res = await authFetch(
//         "http://localhost:5000/api/auth/verify-otp-register",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(data),
//         }
//       );

//       return await res;
//     } catch (err: any) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // Login User
// export const loginUser = createAsyncThunk(
//   "auth/loginUser",
//   async (
//     credentials: { email: string; password: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const res = await authFetch("http://localhost:5000/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(credentials),
//       });

//       const data = await res; // should return { user, token }
//       return data;
//     } catch (err: any) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // ========== SLICE ==========
// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     logout: (state) => {
//       state.user = null;
//       state.token = null;
//       state.isAuthenticated = false;
//       localStorage.removeItem("user");
//       localStorage.removeItem("token");
//     },
//   },
//   extraReducers: (builder) => {
//     // --- SEND OTP ---
//     builder
//       .addCase(sendOtp.pending, (state) => {
//         state.otpLoading = true;
//         state.otpError = null;
//       })
//       .addCase(sendOtp.fulfilled, (state, action) => {
//         state.otpLoading = false;
//         state.otps.push({ email: action.payload.email });
//       })
//       .addCase(sendOtp.rejected, (state, action) => {
//         state.otpLoading = false;
//         state.otpError = action.payload as string;
//       });

//     // --- VERIFY OTP & REGISTER ---
//     builder
//       .addCase(verifyOTP_And_Register.pending, (state) => {
//         state.registerLoading = true;
//         state.registerError = null;
//       })
//       .addCase(verifyOTP_And_Register.fulfilled, (state, action) => {
//         state.registerLoading = false;

//         const idx = state.otps.findIndex(
//           (o) => o.email === action.meta.arg.email
//         );
//         if (idx !== -1) state.otps[idx].verified = true;
//       })
//       .addCase(verifyOTP_And_Register.rejected, (state, action) => {
//         state.registerLoading = false;
//         state.registerError = action.payload as string;
//       });

//     // --- LOGIN ---
//     builder
//       .addCase(loginUser.pending, (state) => {
//         state.loginLoading = true;
//         state.loginError = null;
//       })
//       .addCase(loginUser.fulfilled, (state, action) => {
//         state.loginLoading = false;
//         state.user = action.payload.user;
//         state.token = action.payload.token;
//         state.isAuthenticated = true;

//         // persist to localStorage
//         localStorage.setItem("user", JSON.stringify(action.payload.user));
//         localStorage.setItem("token", action.payload.token);
//       })
//       .addCase(loginUser.rejected, (state, action) => {
//         state.loginLoading = false;
//         state.loginError = action.payload as string;
//       });
//   },
// });

// export const { logout } = authSlice.actions;
// export default authSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch, AuthError } from "../../utils/api";
import { data } from "react-router-dom";
import { useAppDispatch } from "../hooks";

type User = {
  id?: number;
  name: string;
  email: string;
};

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;

  // OTP
  otps: { email: string; verified?: boolean }[];
  otpLoading: boolean;
  otpError: string | null;

  // Registration
  registerLoading: boolean;
  registerError: string | null;

  // Login
  loginLoading: boolean;
  loginError: string | null;

  // Session
  sessionLoading: boolean;
  sessionError: string | null;

  authenticDetails: boolean;
}

//========== Initial State =========
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,

  otps: [],
  otpLoading: false,
  otpError: null,

  registerLoading: false,
  registerError: null,

  loginLoading: false,
  loginError: null,

  sessionLoading: true,
  sessionError: null,

  authenticDetails: true,
};

// Send Otp
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (emailData: { email: string }, { rejectWithValue }) => {
    try {
      return await authFetch("http://localhost:5000/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify(emailData),
      });
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Verify OTP and register
export const verifyOTP_And_Register = createAsyncThunk(
  "auth/verifyOTP_And_Register",
  async (
    data: { email: string; otp: string; name: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      return await authFetch(
        "http://localhost:5000/api/auth/verify-otp-register",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );
    } catch (err: any) {
      rejectWithValue(err.message);
    }
  }
);

// Login User
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      return await authFetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
    } catch (err: any) {
      rejectWithValue(err.message);
    }
  }
);

// Check Session if cookie is valid then user stays otherwise logs out of system
export const checkSession = createAsyncThunk(
  "auth/checkSession",
  async (_, { rejectWithValue }) => {
    console.log("authSlice.ts: checkSession thunk has started.");
    try {
      const res = await authFetch("http://localhost:5000/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      return res; // must return response
    } catch (err: any) {
      return rejectWithValue(err.message); // must return
    }
  }
);

// Logout
export const logout = createAsyncThunk("auth/logout", async () => {
  await authFetch("http://localhost:5000/api/auth/logout", {
    method: "POST",
  });
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // --- SEND OTP ---
    builder
      .addCase(sendOtp.pending, (state) => {
        state.otpLoading = true;
        state.otpError = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.otpLoading = false;
        state.otps.push({ email: action.payload.email });
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.otpLoading = false;
        state.otpError = action.payload as string;
      });

    // --- VERIFY OTP & REGISTER ---
    builder
      .addCase(verifyOTP_And_Register.pending, (state) => {
        state.registerLoading = true;
        state.registerError = null;
      })
      .addCase(verifyOTP_And_Register.fulfilled, (state, action) => {
        state.registerLoading = false;
        const idx = state.otps.findIndex(
          (o) => o.email === action.meta.arg.email
        );
        if (idx !== -1) state.otps[idx].verified = true;
      })
      .addCase(verifyOTP_And_Register.rejected, (state, action) => {
        state.registerLoading = false;
        state.registerError = action.payload as string;
      });

    // --- LOGIN ---
    builder
      .addCase(loginUser.pending, (state) => {
        state.loginLoading = true;
        state.loginError = null;
        state.authenticDetails = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.authenticDetails = false;
        state.loginLoading = false;
        state.loginError = action.payload as string;
        state.authenticDetails = false;
      });

    // --- CHECK SESSION ---

    builder
      .addCase(checkSession.pending, (state) => {
        state.sessionLoading = true; // reuse loginLoading for now
        state.sessionError = null;
      })
      .addCase(checkSession.fulfilled, (state, action) => {
        state.sessionLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(checkSession.rejected, (state, action) => {
        state.sessionLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.sessionError = action.payload as string;
      });

    // --- LOGOUT ---
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
    });
  },
});

export default authSlice.reducer;
