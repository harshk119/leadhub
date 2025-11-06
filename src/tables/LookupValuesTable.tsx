import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useEffect, useState } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import IconButton from "@mui/material/IconButton";
import CreateTwoToneIcon from "@mui/icons-material/CreateTwoTone";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Button,
  Box,
} from "@mui/material";
import CustomPagination from "../components/CustomPagination";
import FormSelect from "../components/Form/FormSelect";
import FormTextField from "../components/Form/FormTextField";
import TableContainer from "@mui/material/TableContainer";
import { StyledTableCell, StyledTableRow } from "../components/StyledTable";
import SnackBarAlert from "../components/SnackBarAlert";
import {
  deleteLookupValue,
  fetchLookupValues,
  updateLookupValue,
} from "../store/slices/lookupValueSlices";
import { fetchLookups } from "../store/slices/lookupsSlice";

const LookupValuesTable = () => {
  const dispatch = useAppDispatch();
  const { lookupValues, loading, error } = useAppSelector(
    (state) => state.lookupValues
  );
  const { lookups } = useAppSelector((state) => state.lookups);

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedLookupValue, setSelectedLookupValue] = useState<{
    id: number;
    type: string;
    value: string;
  } | null>(null);
  const [page, setPage] = useState(1);
  const rowsPerPage = 5;
  const startIndex = (page - 1) * rowsPerPage;
  const paginatedLookupValues = lookupValues.slice(
    startIndex,
    startIndex + rowsPerPage
  );
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    dispatch(fetchLookupValues());
  }, [dispatch]);

  const handleEditClick = (lookupVal: any) => {
    setSelectedLookupValue(lookupVal);
    setOpenEdit(true);
  };

  const handleDeleteClick = (lookupValue: any) => {
    setSelectedLookupValue(lookupValue);
    setOpenDelete(true);
  };
  const handleEditSave = async () => {
    if (selectedLookupValue?.id) {
      try {
        // await dispatch(
        //   updateLookupValue({
        //     id: selectedLookupValue.id,
        //     lookupValueData: {
        //       lookupType: selectedLookupValue.type,
        //       lookupValue: selectedLookupValue.value,
        //     },
        //   })
        // ).unwrap();
        const payload = {
          id: selectedLookupValue.id,
          lookupType: selectedLookupValue.type,
          lookupValue: selectedLookupValue.value,
        };
        await dispatch(updateLookupValue(payload)).unwrap();
        await dispatch(fetchLookupValues());
        setSnackbar({
          open: true,
          message: "Lookup value updated successfully!",
          severity: "success",
        });
        setOpenEdit(false);
      } catch {
        setSnackbar({
          open: true,
          message: "Failed to update lookup value",
          severity: "error",
        });
      }
    }
  };
  const confirmDelete = async () => {
    if (selectedLookupValue) {
      try {
        await dispatch(deleteLookupValue(selectedLookupValue.id)).unwrap();
        setSnackbar({
          open: true,
          message: "Lookup value deleted successfully!",
          severity: "error",
        });
        setOpenDelete(false);
      } catch {
        setSnackbar({
          open: true,
          message: "Cannot delete lookup value because Some error occured",
          severity: "warning",
        });
        setOpenDelete(false);
      }
    }
  };
  return (
    <>
      {loading && <p>Loading Lookup Values...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {lookupValues.length > 0 ? (
        <>
          <Typography variant="h4" sx={{ mt: 2 }}>
            Lookup Values 
          </Typography>
          <TableContainer component={Paper} sx={{ maxWidth: 750, mt: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <StyledTableCell>Lookup Type</StyledTableCell>
                  <StyledTableCell>Lookup Value</StyledTableCell>
                  <StyledTableCell align="center">Actions</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedLookupValues.map((lookupVal: any) => (
                  <StyledTableRow key={lookupVal.id}>
                    <TableCell>{lookupVal.type}</TableCell>
                    <TableCell>{lookupVal.value}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        onClick={() => handleEditClick(lookupVal)}
                      >
                        <CreateTwoToneIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteClick(lookupVal)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </StyledTableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TableRow>
            <TableCell colSpan={3} align="center">
              <CustomPagination
                totalCount={lookupValues.length}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={(newPage) => setPage(newPage)}
              />
            </TableCell>
          </TableRow>

          {/* Edit Dialog */}
          <Dialog
            open={openEdit}
            onClose={() => setOpenEdit(false)}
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
              Edit Lookup Value
            </DialogTitle>

            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <FormSelect
                    id="edit-lookup-type"
                    label="Lookup Type"
                    value={selectedLookupValue?.type || ""}
                    setData={(val) =>
                      setSelectedLookupValue((prev) => ({
                        ...prev!,
                        type: val,
                      }))
                    }
                    options={lookups.map((l: any) => ({
                      value: l.type,
                      label: l.type,
                    }))}
                  />
                </Grid>
                <Grid size={12}>
                  <FormTextField
                    id="edit-lookup-value"
                    label="Lookup Value"
                    placeholder="Enter Lookup Value"
                    value={selectedLookupValue?.value || ""}
                    setData={(val) =>
                      setSelectedLookupValue((prev) => ({
                        ...prev!,
                        value: val,
                      }))
                    }
                  />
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
              <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleEditSave}>
                Save Changes
              </Button>
            </DialogActions>
          </Dialog>

          {/* Delete Confirm Dialog */}
          <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
            <DialogTitle>Delete Lookup Value</DialogTitle>
            <DialogContent>
              Are you sure you want to delete "{selectedLookupValue?.value}"
              from {selectedLookupValue?.type}?
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
              <Button variant="contained" color="error" onClick={confirmDelete}>
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </>
      ) : (
        <Typography variant="h6" color="textSecondary">
          No Lookup Values Available
        </Typography>
      )}

      {/* Snackbar */}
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

export default LookupValuesTable;
