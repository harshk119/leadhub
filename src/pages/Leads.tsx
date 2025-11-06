import React from "react";
import { Button } from "@mui/material";
import LeadModal from "../modal/LeadModal";
import LeadsTable from "../tables/LeadsTable";
import { deleteLeads, fetchLeads, type Lead } from "../store/slices/leadsSlice";
import SnackBarAlert from "../components/SnackBarAlert";
import axios from "axios";
import { authFetch } from "../utils/api";
import { useAppDispatch } from "../store/hooks";
const Leads = () => {
  const [open, setOpen] = React.useState(false);
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null);
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState("");
  const [snackbarSeverity, setSnackbarSeverity] = React.useState<
    "success" | "error" | "info" | "warning"
  >("success");
  const dispatch = useAppDispatch();
  const handleAdd = () => {
    setSelectedLead(null);
    setOpen(true);
  };
  const handleEdit = async (lead: Lead) => {
    try {
      // const res = await axios.get(`http://localhost:5000/api/leads/${lead.id}`);
      const res = await authFetch(`http://localhost:5000/api/leads/${lead.id}`);
      const data = res;
      const mappedLead: Lead = {
        id: data.id,
        name: data.name,
        email: data.email_address,
        role: data.role,
        lead: data.lead,
        phoneNumber: data.phone_number,
        contactName: data.contact_name,
        companyName: data.company_name,
        createDate: data.create_date,
      };
      console.log("HIIIIIIIIIIIIII");
      console.log(mappedLead);

      setSelectedLead(mappedLead);
      setOpen(true);
    } catch (err) {
      console.log(err);
      alert("Failed to load lead state");
    } finally {
    }
  };
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteLeads(id));
      setSnackbarMessage("Deal deleted successfully!");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      dispatch(fetchLeads());
    } catch (error) {
      setSnackbarMessage("Failed to delete deal.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        sx={{ width: "13%" }}
        onClick={handleAdd}
      >
        + Add Leads
      </Button>
      <LeadModal
        open={open}
        onClose={() => setOpen(false)}
        leadData={selectedLead}
        onSuccess={(message: string) => {
          setSnackbarMessage(message);
          setSnackbarOpen(true);
          setSnackbarSeverity("success");
        }}
        onDelete={(message: string) => {
          setSnackbarMessage(message);
          setSnackbarOpen(true);
          setSnackbarSeverity("error");
        }}
      ></LeadModal>
      <LeadsTable onEdit={handleEdit} onDelete={handleDelete}></LeadsTable>
      <SnackBarAlert
        open={snackbarOpen}
        message={snackbarMessage}
        severity={snackbarSeverity}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
      />
    </>
  );
};

export default Leads;
