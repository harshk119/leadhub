import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useState } from "react";

import type { AlertColor } from "@mui/material/Alert";
interface SnackbarAlertProps {
  open: boolean;
  message: string;
  severity?: AlertColor;
  onClose: () => void;
  autoHideDuration?: number;
}
const SnackBarAlert: React.FC<SnackbarAlertProps> = ({
  open,
  message,
  severity,
  onClose,
  autoHideDuration,
}) => {
  return (
    <>
      <Snackbar
        open={open}
        autoHideDuration={autoHideDuration}
        onClose={() => onClose()}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => onClose()}
          severity={severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SnackBarAlert;
