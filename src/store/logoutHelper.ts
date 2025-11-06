// store/logoutHelper.ts
let logoutFn: (() => void) | null = null;

export const setLogoutFunction = (fn: () => void) => {
  logoutFn = fn;
};

export const forceLogout = () => {
  if (logoutFn) {
    logoutFn();
  } else {
    console.warn("forceLogout called before logoutFn was set");
    localStorage.removeItem("token");
    window.location.href = "/login";
  }
};
