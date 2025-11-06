import { Button, Grid } from "@mui/material";
import FormTextField from "../Form/FormTextField";
import { useState } from "react";
import axios from "axios";
import { useAppDispatch } from "../../store/hooks";
import { addLookup, fetchLookups } from "../../store/slices/lookupsSlice";
import SnackBarAlert from "../SnackBarAlert";
import Error from "../Error";
import { authFetch } from "../../utils/api";
import * as Yup from "yup";
const AddLookup = () => {
  const dispatch = useAppDispatch();
  const [lookupType, setLookupType] = useState("");
  const [error, setError] = useState<{ lookupType?: string }>({});
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const validationSchema = Yup.object().shape({
    lookupType: Yup.string()
      .trim()
      .required("Lookup type is required")
      .test(
        "unique",
        "This lookup type already exists",
        async function (value) {
          if (!value) return false;

          try {
            const res = await authFetch(
              `http://localhost:5000/api/lookups/check-type?type=${encodeURIComponent(
                value
              )}`
            );

            // expect backend response like { isUnique: true/false }
            if (res.isUnique) {
              return true;
            }

            return this.createError({
              message: "This lookup type already exists",
            });
          } catch (err) {
            console.error("Validation API error:", err);
            // Optional → return true so network errors don’t block form submission
            return true;
          }
        }
      ),
  });

  const handleAdd = async () => {
    try {
      if (!lookupType.trim()) return;
      await validationSchema.validate({ lookupType }, { abortEarly: false });

      dispatch(addLookup({ type: lookupType }));
      setSnackbar({
        open: true,
        message: "Lookup added successfully!",
        severity: "success",
      });
      dispatch(fetchLookups());
      setLookupType("");
    } catch (err: any) {
      if (err.name === "ValidationError") {
        const fieldErrors: { lookupType?: string } = {};
        err.inner.forEach((validationError: any) => {
          if (validationError.path === "lookupType") {
            fieldErrors.lookupType = validationError.message;
          }
        });
        setError(fieldErrors);
      } else {
        setSnackbar({
          open: true,
          message: "Failed to add lookup",
          severity: "error",
        });
      }
    }
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid size={6}>
          <FormTextField
            placeholder="Enter new lookup type"
            id="lookup"
            value={lookupType}
            setData={(val) => {
              setLookupType(val);
              setError({});
            }}
          />
          {error.lookupType && <Error message={error.lookupType}></Error>}
        </Grid>
        <Grid size={3}>
          <Button
            variant="contained"
            sx={{ mt: 0.5, height: 42 }}
            onClick={handleAdd}
          >
            Add Lookup Type
          </Button>
        </Grid>
      </Grid>
      <SnackBarAlert
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        autoHideDuration={3000}
      />
    </>
  );
};

export default AddLookup;
