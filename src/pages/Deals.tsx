import React, { useState } from "react";
import { Button, Box } from "@mui/material";
import DealModal from "../modal/DealModal";
import DealsTable from "../tables/DealsTable";
import type { Deal } from "../store/slices/dealsSlice";
import axios from "axios";
import { authFetch } from "../utils/api";
import dayjs from "dayjs";
import { deleteDeals } from "../store/slices/dealsSlice";
import { useAppDispatch } from "../store/hooks";
import SnackBarAlert from "../components/SnackBarAlert";

const Deals = () => {
  const [open, setOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<
    "success" | "error" | "info" | "warning"
  >("success");
  // Deals.tsx
  const dispatch = useAppDispatch();
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteDeals(id)); // Assuming this is a thunk
      setSnackbarMessage("Deal deleted successfully!");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } catch (error) {
      setSnackbarMessage("Failed to delete deal.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };
  const handleAdd = () => {
    setSelectedDeal(null); // Clear previous data
    setOpen(true);
  };

  // const handleEdit = (deal: Deal) => {
  //   setSelectedDeal(deal);
  //   setOpen(true);
  // };
  const handleEdit = async (deal: Deal) => {
    try {
      // const res = await axios.get(`http://localhost:5000/api/deals/${deal.id}`);
      const res = await authFetch(`http://localhost:5000/api/deals/${deal.id}`);
      const data = res;
      const mappedDeal: Deal = {
        id: data.id,
        dealOwner: data.deal_owner,
        contactName: data.contact_name,
        dealName: data.deal_name,
        phoneNumber: data.phone_number,
        email: data.email_address,
        dealAmount: data.deal_amount?.toString() ?? "",
        currency: data.currency,
        dealCode: data.deal_code,
        dealType: data.deal_type,
        category: data.category,
        probability: data.probability?.toString() ?? "",
        expectedRevenue: data.expected_revenue?.toString() ?? "",
        leadSource: data.lead_source,
        campaign: data.campaign_source,
        createDate: data.create_date ? dayjs(data.create_date) : null,
        closeDate: data.close_date ? dayjs(data.close_date) : null,
        startTime: data.start_time ? dayjs(data.start_time) : null,
        closeTime: data.close_time ? dayjs(data.close_time) : null,
        stage: data.stage,
        priority: data.priority,
      };
      setSelectedDeal(mappedDeal);

      setOpen(true);
    } catch (err) {
      console.log(err);
      alert("Failed to load deal state");
    } finally {
    }
  };
  return (
    <>
      <Box
        sx={{
          backgroundColor: "whitesmoke",
          minHeight: "100vh", // makes it cover full height of viewport
          p: 3, // padding
        }}
      >
        <Button
          variant="contained"
          color="primary"
          sx={{ width: "10%" }}
          onClick={handleAdd}
        >
          + Add Deal
        </Button>
        <DealModal
          open={open}
          onClose={() => setOpen(false)}
          dealData={selectedDeal}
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
        />
        <DealsTable onEdit={handleEdit} onDelete={handleDelete} />

        <SnackBarAlert
          open={snackbarOpen}
          message={snackbarMessage}
          severity={snackbarSeverity}
          autoHideDuration={2000}
          onClose={() => setSnackbarOpen(false)}
        />
      </Box>
    </>
  );
};

export default Deals;
