// import { forceLogout } from "../store/logoutHelper";

// export const authFetch = async (url: string, options: RequestInit = {}) => {
//   const token = localStorage.getItem("token");
//   console.log("[authFetch] Token in localStorage:", token);

//   const headers: Record<string, string> = {
//     ...(options.headers as Record<string, string>),
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };

//   // ❌ Don’t add Content-Type if body is FormData
//   if (!(options.body instanceof FormData)) {
//     headers["Content-Type"] = "application/json";
//   }

//   try {
//     const res = await fetch(url, { ...options, headers });

//     if (res.status === 401 || res.status === 403) {
//       console.warn("[authFetch] Invalid/expired token → logout");
//       forceLogout();
//       throw new Error("Session expired. Please log in again.");
//     }

//     const data = await res.json().catch(() => null);
//     if (!res.ok) throw new Error(data?.error || "Something went wrong");
//     return data;
//   } catch (err: any) {
//     console.error("[authFetch] Exception:", err.message);
//     throw err;
//   }
// };
// Custom error class for authentication issues

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export const authFetch = async (url: string, options: RequestInit = {}) => {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers as Record<string, string>),
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
      },
      credentials: "include",
    });

    // If we get a 401 or 403, throw our custom error
    if (res.status === 401 || res.status === 403) {
      console.warn("[authFetch] Unauthorized or Forbidden");
      throw new AuthError("Session expired. Please log in again.", res.status);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || "Something went Wrong");
    }
    return data;
  } catch (error: any) {
    // Re-throw the error so the thunk can catch it
    console.error("[authFetch] Exception:", error.message);
    throw error;
  }
};
