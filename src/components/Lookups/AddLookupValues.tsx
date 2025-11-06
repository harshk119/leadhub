import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
} from "@mui/material";
import * as Yup from "yup";
import FormSelect from "../Form/FormSelect";
import FormTextField from "../Form/FormTextField";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchLookups } from "../../store/slices/lookupsSlice";
import {
  addLookupValue,
  fetchLookupValues,
} from "../../store/slices/lookupValueSlices";
import Error from "../Error";
import SnackBarAlert from "../SnackBarAlert";
import { authFetch } from "../../utils/api";

const initialLookupValueFields = {
  lookupType: "",
  lookupValue: "",
};

const AddLookupValues = () => {
  const dispatch = useAppDispatch();
  const { lookups } = useAppSelector((state) => state.lookups);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const validationSchema = Yup.object({
    lookupType: Yup.string().required("Please select lookup type"),
    lookupValue: Yup.string()
      .trim()
      .required("Lookup value is required")
      .test(
        "unique",
        "This lookup value already exists for the selected type",
        async function (value) {
          const { lookupType } = this.parent;

          if (!value || !lookupType) return true;

          try {
            const res = await authFetch(
              `http://localhost:5000/api/lookup-values/check-type?type=${encodeURIComponent(
                lookupType
              )}&value=${encodeURIComponent(value)}`
            );

            return res.isUnique; // ✅ backend should return { isUnique: true/false }
          } catch (err) {
            console.error("Validation API error:", err);
            return this.createError({
              message: "Error validating lookup value",
            });
          }
        }
      ),
  });

  const [open, setOpen] = useState(false);
  const [lookupValueFields, setLookupValueFields] = useState(
    initialLookupValueFields
  );
  const [error, setError] = useState<{
    lookupType?: string;
    lookupValue?: string;
  }>({});

  useEffect(() => {
    dispatch(fetchLookups());
  }, [dispatch]);

  const handleAdd = async () => {
    try {
      await validationSchema.validate(lookupValueFields, { abortEarly: false });

      // ✅ clear previous errors if validation passes
      setError({});

      await dispatch(
        addLookupValue({
          lookupType: lookupValueFields.lookupType,
          lookupValue: lookupValueFields.lookupValue,
        })
      );

      await dispatch(fetchLookupValues());
      setOpen(false);
      setLookupValueFields(initialLookupValueFields);

      setSnackbar({
        open: true,
        message: "Lookup value added successfully!",
        severity: "success",
      });
    } catch (err: any) {
      if (err.name === "ValidationError") {
        const fieldErrors: { lookupType?: string; lookupValue?: string } = {};
        err.inner.forEach((validationError: any) => {
          if (validationError.path === "lookupType") {
            fieldErrors.lookupType = validationError.message;
          }
          if (validationError.path === "lookupValue") {
            fieldErrors.lookupValue = validationError.message;
          }
        });
        setError(fieldErrors);
      }

      setSnackbar({
        open: true,
        message: "Failed to add lookup value",
        severity: "error",
      });
    }
  };

  return (
    <>
      <Button
        variant="contained"
        sx={{ mt: 0.5, height: 42 }}
        onClick={() => setOpen(true)}
      >
        Add Lookup Values
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            position: "sticky",
            top: 0,
            bgcolor: "background.paper",
            zIndex: 1,
          }}
        >
          Add Lookup Values
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={12}>
              <FormSelect
                id="lookup-type"
                label="Lookup Type"
                value={lookupValueFields.lookupType}
                setData={(val) =>
                  setLookupValueFields({
                    ...lookupValueFields,
                    lookupType: val,
                  })
                }
                options={lookups.map((l: any) => ({
                  value: l.type,
                  label: l.type,
                }))}
              />
              {error.lookupType && <Error message={error.lookupType} />}
            </Grid>

            <Grid size={12}>
              <FormTextField
                id="lookup-value"
                label="Lookup Value"
                placeholder="Enter Lookup Value"
                value={lookupValueFields.lookupValue}
                setData={(val) =>
                  setLookupValueFields({
                    ...lookupValueFields,
                    lookupValue: val,
                  })
                }
              />
              {error.lookupValue && <Error message={error.lookupValue} />}
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            position: "sticky",
            bottom: 0,
            bgcolor: "background.paper",
            zIndex: 1,
          }}
        >
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Add Lookup Value
          </Button>
        </DialogActions>
      </Dialog>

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

export default AddLookupValues;
