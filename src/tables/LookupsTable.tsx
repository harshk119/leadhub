import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchLookups,
  updateLookup,
  deleteLookup,
} from "../store/slices/lookupsSlice";
import { fetchLookupValues } from "../store/slices/lookupValueSlices";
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
  TextField,
  Tooltip,
  Button,
} from "@mui/material";
import TableContainer from "@mui/material/TableContainer";
import { StyledTableCell, StyledTableRow } from "../components/StyledTable";
import SnackBarAlert from "../components/SnackBarAlert"; // <-- your custom component

const LookupsTable = () => {
  const dispatch = useAppDispatch();
  const { lookups, loading, error } = useAppSelector((state) => state.lookups);
  const { lookupValues } = useAppSelector((state) => state.lookupValues);

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedLookup, setSelectedLookup] = useState<{
    id: number;
    type: string;
  } | null>(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    dispatch(fetchLookups());
    dispatch(fetchLookupValues());
  }, [dispatch]);
  const hasValues = (type: string) =>
    lookupValues.some((lv) => lv.lookupType === type);

  const handleEditClick = (lookup: any) => {
    setSelectedLookup(lookup);
    setOpenEdit(true);
  };

  const handleSave = async () => {
    if (selectedLookup) {
      try {
        await dispatch(updateLookup(selectedLookup)).unwrap();
        setSnackbar({
          open: true,
          message: "Lookup updated successfully!",
          severity: "success",
        });
        setOpenEdit(false);
      } catch {
        setSnackbar({
          open: true,
          message:
            "Cannot update lookup because it has associated values or Some error occured",
          severity: "error",
        });
        setOpenEdit(false);
      }
    }
  };

  const handleDeleteClick = (lookup: any) => {
    setSelectedLookup(lookup);
    setOpenDelete(true);
  };

  const confirmDelete = async () => {
    if (selectedLookup) {
      try {
        await dispatch(deleteLookup(selectedLookup.id)).unwrap();
        setSnackbar({
          open: true,
          message: "Lookup deleted successfully!",
          severity: "error",
        });
        setOpenDelete(false);
      } catch {
        setSnackbar({
          open: true,
          message:
            "Cannot delete lookup because it has associated values or Some error occured",
          severity: "error",
        });
        setOpenDelete(false);
      }
    }
  };

  return (
    <>
      {loading && <p>Loading Lookups...</p>}
      {/* {error && <p style={{ color: "red" }}>Error: {error}</p>} */}

      {lookups.length > 0 ? (
        <>
          <Typography variant="h4" sx={{ mt: 2 }}>
            Lookups
          </Typography>
          <TableContainer component={Paper} sx={{ maxWidth: 600, mt: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <StyledTableCell>Lookups</StyledTableCell>
                  <StyledTableCell align="center">Actions</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lookups.map((lookup: any) => {
                  const disabled = hasValues(lookup.type);
                  return (
                    <StyledTableRow key={lookup.id}>
                      <TableCell>{lookup.type}</TableCell>
                      <TableCell align="center">
                        <Tooltip
                          title={
                            disabled
                              ? "Cannot edit/delete: Values exist for this lookup"
                              : ""
                          }
                        >
                          <span>
                            <IconButton
                              color="primary"
                              onClick={() => handleEditClick(lookup)}
                              disabled={disabled}
                            >
                              <CreateTwoToneIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip
                          title={
                            disabled
                              ? "Cannot edit/delete: Values exist for this lookup"
                              : ""
                          }
                        >
                          <span>
                            <IconButton
                              color="error"
                              onClick={() => handleDeleteClick(lookup)}
                              disabled={disabled}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </StyledTableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Edit Dialog */}
          <Dialog open={openEdit} onClose={() => setOpenEdit(false)}>
            <DialogTitle>Edit Lookup</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                margin="dense"
                fullWidth
                value={selectedLookup?.type || ""}
                onChange={(e) =>
                  setSelectedLookup({
                    ...selectedLookup!,
                    type: e.target.value,
                  })
                }
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleSave}>
                Save
              </Button>
            </DialogActions>
          </Dialog>

          {/* Delete Confirm Dialog */}
          <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
            <DialogTitle>Delete Lookup</DialogTitle>
            <DialogContent>
              Are you sure you want to delete "{selectedLookup?.type}"?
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
          No Lookups Available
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

export default LookupsTable;
