import React, { useState } from "react";
import * as Yup from "yup";
import { Box, Grid, Modal, Typography, Button, Alert } from "@mui/material";
import axios from "axios";
import FormSelect from "../components/Form/FormSelect";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addDeal, updateDeal, fetchDeals } from "../store/slices/dealsSlice";
import type { Deal } from "../store/slices/dealsSlice";
import FormTextField from "../components/Form/FormTextField";
import FormDatePicker from "../components/Form/FormDatePicker";
import FormTimePicker from "../components/Form/FormTimePicker";
import { Dayjs } from "dayjs";
import dayjs from "dayjs";
import Error from "../components/Error";
import { fetchDropdownValues } from "../store/slices/lookupValueSlices";
import { authFetch } from "../utils/api";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 1100,
  height: "80vh",
  bgcolor: "background.paper",
  boxShadow: 8,
  p: 0,
  display: "flex",
  flexDirection: "column",
};

type DealModalProps = {
  open: boolean;
  onClose: () => void;
  dealData: Deal | null;
  onSuccess: (message: string) => void;
  onDelete: (message: string) => void;
};
const initialFormData = {
  dealOwner: "",
  contactName: "",
  dealName: "",
  phoneNumber: "",
  email: "",
  dealAmount: "",
  currency: "",
  leadSource: "",
  dealCode: "",
  campaign: "",
  dealType: "",
  category: "",
  createDate: null as Dayjs | null,
  startTime: null as Dayjs | null,
  probability: "",
  closeDate: null as Dayjs | null,
  closeTime: null as Dayjs | null,
  expectedRevenue: "",
  stage: "",
  priority: "",
};
const ValidationSchema = Yup.object({
  dealOwner: Yup.string().required("Please select deal owner"),
  contactName: Yup.string().required("Contact name is required"),
  dealName: Yup.string().required("Deal name is required"),
  phoneNumber: Yup.string()
    .matches(/^\d{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  email: Yup.string()
    .required("Email is required")
    .email("Invalid Email Format")
    .test("unique-email", "Email already exists", async function (value) {
      if (!value) return true;

      const { id } = this.parent; // 👈 get current deal id from form state

      try {
        const res = await authFetch(
          `http://localhost:5000/api/deals/check-email?email=${encodeURIComponent(
            value
          )}&id=${id ?? ""}` // 👈 include id when editing
        );

        return res.isUnique; // backend should handle skipping this id
      } catch (error) {
        return true; // fail-safe → don’t block submission
      }
    }),

  dealAmount: Yup.string().required("Deal amount is required"),
  dealType: Yup.string().required("Please select deal type"),
  campaign: Yup.string().required("Please select campaign"),
});
const DealModal: React.FC<DealModalProps> = ({
  open,
  onClose,
  dealData,
  onSuccess,
}) => {
  React.useEffect(() => {
    if (dealData) {
      setFormData({
        ...initialFormData,
        ...dealData,
        createDate: dealData.createDate ? dayjs(dealData.createDate) : null,
        closeDate: dealData.closeDate ? dayjs(dealData.closeDate) : null,
        startTime: dealData.startTime ? dayjs(dealData.startTime) : null,
        closeTime: dealData.closeTime ? dayjs(dealData.closeTime) : null,
      });
    } else {
      setFormData(initialFormData);
    }
  }, [dealData]);

  const dropdownValues = useAppSelector(
    (state) => state.lookupValues.dropdownValues
  );

  const [cleared, setCleared] = React.useState(false);
  const [formData, setFormData] = React.useState(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isEditMode = Boolean(dealData?.id);

  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.deals);
  React.useEffect(() => {
    if (open) {
      dispatch(fetchDropdownValues("DEAL_OWNERS"));
      dispatch(fetchDropdownValues("DEAL_TYPES"));
      dispatch(fetchDropdownValues("CAMPAIGNS"));
      dispatch(fetchDropdownValues("CURRENCIES"));
      dispatch(fetchDropdownValues("LEAD_SOURCES"));
      dispatch(fetchDropdownValues("PRIORITIES"));
      dispatch(fetchDropdownValues("STAGES"));
      dispatch(fetchDropdownValues("CATEGORIES"));
    }
  }, [dispatch, open]);

  const handleSubmit = async () => {
    try {
      await ValidationSchema.validate(formData, { abortEarly: false });

      const payload: Deal = {
        ...formData,
        createDate: formData.createDate ?? null,
        closeDate: formData.closeDate ?? null,
        startTime: formData.startTime ?? null,
        closeTime: formData.closeTime ?? null,
      };

      if (dealData?.id) {
        await dispatch(updateDeal({ id: dealData.id, dealData: payload }));
        onSuccess("Deal updated successfully!");
      } else {
        await dispatch(addDeal(payload)); // also change addDeal type if needed
        onSuccess("Deal added successfully!");
      }
      dispatch(fetchDeals());
      setFormData(initialFormData);
      onClose();
    } catch (error: any) {
      const newErrors: Record<string, string> = {};
      error.inner?.forEach((err: any) => {
        newErrors[err.path] = err.message;
      });
      setErrors(newErrors);
    }
  };

  const currencies =
    dropdownValues["CURRENCIES"]?.map((val) => ({
      value: val.lookupValue,
      label: val.lookupValue,
    })) || [];

  const priorities =
    dropdownValues["PRIORITIES"]?.map((val) => ({
      value: val.lookupValue,
      label: val.lookupValue,
    })) || [];

  React.useEffect(() => {
    if (cleared) {
      const timeout = setTimeout(() => setCleared(false), 1500);
      return () => clearTimeout(timeout);
    }
  }, [cleared]);
  React.useEffect(() => {
    if (!formData.currency && currencies.length > 0) {
      setFormData((prev) => ({
        ...prev,
        currency: currencies[0].value,
      }));
    }
  }, [currencies, formData.currency]);
  React.useEffect(() => {
    if (!formData.priority && priorities.length > 0) {
      setFormData((prev) => ({
        ...prev,
        priority: priorities[0].value,
      }));
    }
  }, [priorities, formData.priority]);
  
  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <Typography variant="h4" sx={{ ml: 5, mt: 5 }}>
          Deal Information
        </Typography>
        <Box sx={{ p: 5, overflowY: "auto", maxHeight: "calc(80vh - 80px)" }}>
          <Grid container spacing={2}>
            <Grid size={6}>
              <FormSelect
                label="Deal Owner"
                options={dropdownValues["DEAL_OWNERS"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="deal-owner"
                value={formData.dealOwner}
                setData={(value) => {
                  setFormData({ ...formData, dealOwner: value });
                }}
              />
              {errors.dealOwner && <Error message={errors.dealOwner}></Error>}
            </Grid>
            <Grid size={6}>
              <FormTextField
                id="contact-name"
                label="Contact Name"
                placeholder="Enter contact name"
                value={formData.contactName}
                // setData={(value)=>{setContactName(value)}}
                setData={(value) => {
                  setFormData({ ...formData, contactName: value });
                }}
              />
              {errors.contactName && (
                <Error message={errors.contactName}></Error>
              )}
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={6}>
              <FormTextField
                id="deal-name"
                label="Deal Name"
                placeholder="Enter deal name"
                value={formData.dealName}
                setData={(value) => {
                  setFormData({ ...formData, dealName: value });
                }}
              />
              {errors.dealName && <Error message={errors.dealName}></Error>}
            </Grid>
            <Grid size={3}>
              <FormTextField
                id="phone-number"
                label="Phone Number"
                placeholder="Enter phone number"
                value={formData.phoneNumber}
                setData={(value) => {
                  setFormData({ ...formData, phoneNumber: value });
                }}
              />
              {errors.phoneNumber && (
                <Error message={errors.phoneNumber}></Error>
              )}
            </Grid>
            <Grid size={3}>
              <FormTextField
                id="email"
                label="Email"
                placeholder="Enter email"
                value={formData.email}
                setData={(value) => {
                  setFormData({ ...formData, email: value });
                }}
              />
              {errors.email && <Error message={errors.email}></Error>}
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={3}>
              <FormTextField
                id="deal-amount"
                label="Deal Amount"
                placeholder="Enter amount"
                value={formData.dealAmount}
                setData={(value) => {
                  setFormData({ ...formData, dealAmount: value });
                }}
              />
              {errors.dealAmount && <Error message={errors.dealAmount}></Error>}
            </Grid>
            <Grid size={3}>
              <FormSelect
                label="Currency"
                options={dropdownValues["CURRENCIES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="currency"
                defaultValue={currencies[0]?.value}
                value={formData.currency}
                setData={(value) => {
                  setFormData({ ...formData, currency: value });
                }}
              />
            </Grid>
            <Grid size={6}>
              <FormSelect
                label="Lead Source"
                options={dropdownValues["LEAD_SOURCES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="lead-source"
                value={formData.leadSource}
                setData={(value) => {
                  setFormData({ ...formData, leadSource: value });
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={6}>
              <FormTextField
                id="deal-code"
                label="Deal Code"
                placeholder="Enter deal code"
                value={formData.dealCode}
                setData={(value) => {
                  setFormData({ ...formData, dealCode: value });
                }}
              />
            </Grid>
            <Grid size={6}>
              <FormSelect
                label="Campaign"
                options={dropdownValues["CAMPAIGNS"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="campaign"
                value={formData.campaign}
                setData={(value) => {
                  setFormData({ ...formData, campaign: value });
                }}
              />
              {errors.campaign && <Error message={errors.campaign}></Error>}
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={6}>
              <FormSelect
                label="Deal Type"
                options={dropdownValues["DEAL_TYPES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="deal-type"
                value={formData.dealType}
                setData={(value) => {
                  setFormData({ ...formData, dealType: value });
                }}
              />
              {errors.dealType && <Error message={errors.dealType}></Error>}
            </Grid>
            <Grid size={6}>
              <FormSelect
                label="Category"
                options={dropdownValues["CATEGORIES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="category"
                value={formData.category}
                setData={(value) => {
                  setFormData({ ...formData, category: value });
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={3}>
              <FormDatePicker
                label="Create Date"
                value={formData.createDate}
                setData={(date) =>
                  setFormData({ ...formData, createDate: date })
                }
                onClear={() => setCleared(true)}
              />
            </Grid>
            <Grid size={3}>
              <FormTimePicker
                label="Start Time"
                value={formData.startTime}
                setData={(time) =>
                  setFormData({ ...formData, startTime: time })
                }
                onClear={() => setCleared(true)}
              />
            </Grid>
            <Grid size={6}>
              <FormTextField
                id="probability"
                label="Probability (%)"
                placeholder="Enter value"
                value={formData.probability}
                setData={(value) => {
                  setFormData({ ...formData, probability: value });
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={3}>
              <FormDatePicker
                label="Closing Date"
                value={formData.closeDate}
                setData={(date) =>
                  setFormData({ ...formData, closeDate: date })
                }
                onClear={() => setCleared(true)}
              />
            </Grid>
            <Grid size={3}>
              <FormTimePicker
                label="Closing Time"
                value={formData.closeTime}
                setData={(time) =>
                  setFormData({ ...formData, closeTime: time })
                }
                onClear={() => setCleared(true)}
              />
            </Grid>
            <Grid size={3}>
              <FormTextField
                id="expected-revenue"
                label="Expected Revenue"
                placeholder="Enter amount"
                value={formData.expectedRevenue}
                setData={(value) => {
                  setFormData({ ...formData, expectedRevenue: value });
                }}
              />
            </Grid>
            <Grid size={3}>
              <FormSelect
                label="Currency"
                options={dropdownValues["CURRENCIES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="currency"
                value={formData.currency}
                defaultValue={currencies[0]?.value}
                setData={(value) => {
                  setFormData({ ...formData, currency: value });
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid size={6}>
              <FormSelect
                label="Stage"
                options={dropdownValues["STAGES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="stage"
                value={formData.stage}
                setData={(value) => {
                  setFormData({ ...formData, stage: value });
                }}
              />
            </Grid>
            <Grid size={6}>
              <FormSelect
                label="Priority"
                options={dropdownValues["PRIORITIES"]?.map((val) => ({
                  value: val.lookupValue, // not lookupValue
                  label: val.lookupValue,
                }))}
                id="priority"
                //
                value={formData.priority}
                setData={(value) => {
                  setFormData({ ...formData, priority: value });
                }}
              />
            </Grid>
          </Grid>

          {cleared && (
            <Alert sx={{ mt: 2 }} severity="success">
              Field cleared!
            </Alert>
          )}
        </Box>

        <Box
          sx={{
            px: 5,
            py: 3,
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button onClick={onClose} color="error">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {isEditMode ? "Update Deal" : "Add Deal"}
            {loading ? "Adding..." : ""}
          </Button>
          {error && <p style={{ color: "red" }}>Error: {error}</p>}
        </Box>
      </Box>
    </Modal>
  );
};

export default DealModal;
