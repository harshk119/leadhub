import React from "react";
import FormTextField from "../components/Form/FormTextField";
import FormDatePicker from "../components/Form/FormDatePicker";
import { Box, Grid, Modal, Typography, Button, Alert } from "@mui/material";
import { Dayjs } from "dayjs";
import dayjs from "dayjs";
import FormSelect from "../components/Form/FormSelect";
import ImageUploadButton from "../components/ImageUploadButton";
import { fetchDropdownValues } from "../store/slices/lookupValueSlices";
import {
  addLead,
  fetchLeads,
  updateLead,
  uploadLeadImage,
  type Lead,
} from "../store/slices/leadsSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import * as Yup from "yup";
import Error from "../components/Error";

type LeadModalProps = {
  open: boolean;
  onClose: () => void;
  leadData: Lead | null;
  onSuccess: (message: string) => void;
  onDelete: (message: string) => void;
};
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

const initialleadFormData = {
  name: "",
  role: "",
  lead: "",
  email: "",
  phoneNumber: "",
  contactName: "",
  companyName: "",
  createDate: null as Dayjs | null,
  image: undefined as string | File | undefined,
};

const LeadValidationSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  role: Yup.string().required("Role is required"),
  email: Yup.string()
    .required("Email is required")
    .email("Invalid Email Format"),
  lead: Yup.string().required("Lead is required"),
  phoneNumber: Yup.string()
    .matches(/^\d{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  contactName: Yup.string().required("Contact name is required"),
  companyName: Yup.string().required("Company name is required"),
  createDate: Yup.string().required("Date is required"),
});

const LeadModal: React.FC<LeadModalProps> = ({
  open,
  onClose,
  leadData,
  onSuccess,
}) => {
  const dropdownValues = useAppSelector(
    (state) => state.lookupValues.dropdownValues
  );
  React.useEffect(() => {
    if (leadData) {
      setLeadFormData({
        ...initialleadFormData,
        ...leadData,
        createDate: leadData.createDate ? dayjs(leadData.createDate) : null,
      });
    } else {
      setLeadFormData(initialleadFormData);
    }
  }, [leadData]);
  const [leadFormData, setLeadFormData] = React.useState(initialleadFormData);
  const [cleared, setCleared] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const isEditMode = Boolean(leadData?.id);
  const dispatch = useAppDispatch();

  const { loading, error } = useAppSelector((state) => state.leads);
  React.useEffect(() => {
    if (open) {
      dispatch(fetchDropdownValues("LEADS"));
    }
  }, [dispatch, open]);

  const handleSubmit = async () => {
    try {
      await LeadValidationSchema.validate(leadFormData, { abortEarly: false });
      let imageFilename: string | undefined;
      if (imageFile) {
        const uploadRes = await dispatch(uploadLeadImage(imageFile)).unwrap();
        imageFilename = uploadRes.filename;
      }
      const payload: Lead = {
        ...leadFormData,
        image: imageFilename,
        createDate: leadFormData.createDate ?? null,
      };
      if (leadData?.id) {
        await dispatch(updateLead({ id: leadData.id, leadData: payload }));
        onSuccess("Lead updated successfully!");
      } else {
        await dispatch(addLead(payload));
        console.log("Submitting payload:", payload);
        onSuccess("Lead added successfully!");
      }
      dispatch(fetchLeads());

      setLeadFormData(initialleadFormData);
      onClose();
    } catch (error: any) {
      const newErrors: Record<string, string> = {};
      error.inner?.forEach((err: any) => {
        newErrors[err.path] = err.message;
      });

      setErrors(newErrors);
    }
  };

  React.useEffect(() => {
    if (cleared) {
      const timeout = setTimeout(() => setCleared(false), 1500);
      return () => clearTimeout(timeout);
    }
  }, [cleared]);

  return (
    <>
      <Modal open={open} onClose={onClose}>
        <Box sx={modalStyle}>
          <Typography variant="h4" sx={{ ml: 5, mt: 5 }}>
            Lead Information
          </Typography>
          <Box sx={{ p: 5, overflow: "auto", maxHeight: "calc(80vh - 80px)" }}>
            <Grid container spacing={2}>
              <Grid size={6}>
                <FormTextField
                  id="name"
                  label="Name"
                  placeholder="Enter name"
                  value={leadFormData.name}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, name: value })
                  }
                ></FormTextField>
                {errors.name && <Error message={errors.name}></Error>}
              </Grid>
              <Grid size={6}>
                <FormTextField
                  id="email"
                  label="Email "
                  placeholder="Enter email"
                  value={leadFormData.email}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, email: value })
                  }
                ></FormTextField>
                {errors.email && <Error message={errors.email}></Error>}
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 3 }}>
              <Grid size={6}>
                <FormTextField
                  id="role"
                  label="Role "
                  placeholder="Enter role"
                  value={leadFormData.role}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, role: value })
                  }
                ></FormTextField>
                {errors.role && <Error message={errors.role}></Error>}
              </Grid>
              <Grid size={6}>
                <FormSelect
                  id="lead"
                  label="Lead"
                  options={dropdownValues["LEADS"]?.map((val) => ({
                    value: val.lookupValue,
                    label: val.lookupValue,
                  }))}
                  value={leadFormData.lead}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, lead: value })
                  }
                ></FormSelect>
                {errors.lead && <Error message={errors.lead}></Error>}
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 3 }}>
              <Grid size={6}>
                <FormTextField
                  id="phone-number"
                  label="Phone Number"
                  placeholder="Enter phone number"
                  value={leadFormData.phoneNumber}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, phoneNumber: value })
                  }
                ></FormTextField>
                {errors.phoneNumber && (
                  <Error message={errors.phoneNumber}></Error>
                )}
              </Grid>
              <Grid size={6}>
                <FormTextField
                  id="contact-name"
                  label="Contact Name"
                  placeholder="Enter contact name"
                  value={leadFormData.contactName}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, contactName: value })
                  }
                ></FormTextField>
                {errors.contactName && (
                  <Error message={errors.contactName}></Error>
                )}
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 3 }}>
              <Grid size={6}>
                <FormTextField
                  id="company-name"
                  label="Company Name"
                  placeholder="Enter company name"
                  value={leadFormData.companyName}
                  setData={(value) =>
                    setLeadFormData({ ...leadFormData, companyName: value })
                  }
                ></FormTextField>
                {errors.companyName && (
                  <Error message={errors.companyName}></Error>
                )}
              </Grid>
              <Grid size={6}>
                <FormDatePicker
                  label="Create Date"
                  value={leadFormData.createDate}
                  setData={(date) =>
                    setLeadFormData({ ...leadFormData, createDate: date })
                  }
                  onClear={() => setCleared(true)}
                ></FormDatePicker>
                {errors.createDate && (
                  <Error message={errors.createDate}></Error>
                )}
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid size={12}>
                <ImageUploadButton
                  onFileSelect={setImageFile}
                ></ImageUploadButton>
              </Grid>
            </Grid>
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
            <Button variant="contained" color="primary" onClick={handleSubmit}>
              {isEditMode ? "Update Lead" : "Add Lead"}
              {loading ? "Adding..." : ""}
            </Button>
            {error && <p style={{ color: "red" }}>Error: {error}</p>}
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default LeadModal;
