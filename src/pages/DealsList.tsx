import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Grid,
  Chip,
  LinearProgress,
  Button,
  Select,
  Box,
  MenuItem,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import CreateTwoToneIcon from "@mui/icons-material/CreateTwoTone";
import DeleteIcon from "@mui/icons-material/Delete";
import DealsListFormSelect from "../components/DealsList/DealsListFormSelect";
import DealsListTab from "../components/DealsList/DealsListTab";
import { fetchDropdownValues } from "../store/slices/lookupValueSlices";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { authFetch } from "../utils/api";

const DealsList = () => {
  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>();

  // --- Dropdown values ---
  const dropdownValues = useAppSelector(
    (state) => state.lookupValues.dropdownValues
  );

  // --- Component state for the deal ---
  const [deal, setDeal] = useState<any>(null);
  const [selectField, setSelectField] = useState({
    category: "",
    priority: "",
    stage: "",
    leadSource: "",
    campaignSource: "",
  });
  const [dealOwner, setDealOwner] = useState("");
  const [openOwnerDialog, setOpenOwnerDialog] = useState(false);

  // --- Fetch dropdown values ---
  useEffect(() => {
    dispatch(fetchDropdownValues("CATEGORIES"));
    dispatch(fetchDropdownValues("PRIORITIES"));
    dispatch(fetchDropdownValues("STAGES"));
    dispatch(fetchDropdownValues("LEAD_SOURCES"));
    dispatch(fetchDropdownValues("CAMPAIGNS"));
    dispatch(fetchDropdownValues("DEAL_OWNERS"));
  }, [dispatch]);

  // --- Fetch deal from API directly ---
  useEffect(() => {
    if (dealId) {
      authFetch(`http://localhost:5000/api/deals/${dealId}`)
        .then((res) => setDeal(res))
        .catch((err) => console.error(err));
    }
  }, [dealId]);

  // --- Update local select fields when deal changes ---
  useEffect(() => {
    if (deal) {
      setSelectField({
        category: deal.category || "",
        priority: deal.priority || "",
        stage: deal.stage || "",
        leadSource: deal.lead_source || "",
        campaignSource: deal.campaign_source || "",
      });
      setDealOwner(deal.deal_owner || "");
    }
  }, [deal]);

  // --- Deal owners dropdown ---
  const dealOwners =
    dropdownValues["DEAL_OWNERS"]?.map((val) => ({
      value: val.lookupValue,
      label: val.lookupValue,
    })) || [];

  return (
    <>
      <Grid container spacing={2}>
        {/* Header */}
        <Grid size={4}>
          <Typography variant="h4" sx={{ mt: 0.5 }}>
            Deals List
          </Typography>
        </Grid>
        <Grid
          size={8}
          sx={{ display: "flex", justifyContent: "flex-end", pr: 6 }}
        >
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              sx={{
                color: "black",
                borderColor: "silver",
                textTransform: "none",
              }}
            >
              <CreateTwoToneIcon sx={{ mr: 0.5, height: 20 }} /> Edit
            </Button>
            <Button
              variant="outlined"
              sx={{ color: "red", borderColor: "red", textTransform: "none" }}
            >
              <DeleteIcon sx={{ mr: 0.5, height: 20 }} /> Delete Deal
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={5}>
          {/* Deal Card */}
          <Card sx={{ borderRadius: 2, boxShadow: 2, minHeight: "40vh", p: 2 }}>
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                {deal?.deal_name}
              </Typography>
              <Typography
                variant="subtitle1"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                USD ${deal?.deal_amount || 0} • {deal?.category || "Category"}
              </Typography>

              {/* Deal Owner */}
              <Stack direction="row" alignItems="center" spacing={1} mt={2}>
                <Avatar src="/avatar.jpg" sx={{ width: 40, height: 40 }} />
                <Stack>
                  <Typography>{dealOwner}</Typography>
                  <Button
                    size="small"
                    sx={{
                      textTransform: "none",
                      fontSize: 12,
                      p: 0,
                      color: "black",
                    }}
                    onClick={() => setOpenOwnerDialog(true)}
                  >
                    Owner ▼
                  </Button>
                </Stack>
              </Stack>

              {/* Status chips */}
              <Stack direction="row" spacing={1} mt={2}>
                <Chip label="SUCCESS" color="success" size="small" />
                <Chip label="LOST" color="error" size="small" />
                <Chip label="CLOSE" variant="outlined" size="small" />
              </Stack>

              <LinearProgress
                variant="determinate"
                value={25}
                sx={{ mt: 3, borderRadius: 5, height: 6 }}
              />
              <Stack direction="row" justifyContent="space-between" mt={1}>
                <Typography variant="body2" color="text.secondary">
                  New
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Dec 15, 05:00AM
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          {/* Switch Owner Dialog */}
          <Dialog
            open={openOwnerDialog}
            onClose={() => setOpenOwnerDialog(false)}
            fullWidth
          >
            <DialogTitle>Switch ownership</DialogTitle>
            <DialogContent>
              <Typography variant="body2" mb={1}>
                Deal Owner
              </Typography>
              <Select
                fullWidth
                value={dealOwner}
                onChange={(e) => setDealOwner(e.target.value)}
              >
                {dealOwners.map((owner) => (
                  <MenuItem key={owner.value} value={owner.value}>
                    {owner.label}
                  </MenuItem>
                ))}
              </Select>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenOwnerDialog(false)} color="error">
                Cancel
              </Button>
              <Button
                onClick={() => setOpenOwnerDialog(false)}
                variant="contained"
              >
                Save
              </Button>
            </DialogActions>
          </Dialog>

          {/* Other Information */}
          <Box
            sx={{
              backgroundColor: "white",
              border: 3,
              borderRadius: 3,
              borderColor: "whitesmoke",
              minHeight: "75vh",
              mt: 3,
              p: 3,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              Other Information
            </Typography>
            <Stack direction="column" spacing={1} sx={{ mt: 3 }}>
              <DealsListFormSelect
                id="category"
                label="Category"
                options={dropdownValues["CATEGORIES"]?.map((val) => ({
                  value: val.lookupValue,
                  label: val.lookupValue,
                }))}
                value={selectField.category}
                setData={(value) =>
                  setSelectField({ ...selectField, category: value })
                }
              />
              <DealsListFormSelect
                id="priority"
                label="Priority"
                options={dropdownValues["PRIORITIES"]?.map((val) => ({
                  value: val.lookupValue,
                  label: val.lookupValue,
                }))}
                value={selectField.priority}
                setData={(value) =>
                  setSelectField({ ...selectField, priority: value })
                }
              />
              <DealsListFormSelect
                id="stage"
                label="Stage"
                options={dropdownValues["STAGES"]?.map((val) => ({
                  value: val.lookupValue,
                  label: val.lookupValue,
                }))}
                value={selectField.stage}
                setData={(value) =>
                  setSelectField({ ...selectField, stage: value })
                }
              />
              <DealsListFormSelect
                id="lead-source"
                label="Lead Source"
                options={dropdownValues["LEAD_SOURCES"]?.map((val) => ({
                  value: val.lookupValue,
                  label: val.lookupValue,
                }))}
                value={selectField.leadSource}
                setData={(value) =>
                  setSelectField({ ...selectField, leadSource: value })
                }
              />
              <DealsListFormSelect
                id="campaign-source"
                label="Campaign Source"
                options={dropdownValues["CAMPAIGNS"]?.map((val) => ({
                  value: val.lookupValue,
                  label: val.lookupValue,
                }))}
                value={selectField.campaignSource}
                setData={(value) =>
                  setSelectField({ ...selectField, campaignSource: value })
                }
              />
            </Stack>
          </Box>
        </Grid>

        {/* Right Tab */}
        <Grid size={7}>
          <DealsListTab />
        </Grid>
      </Grid>
    </>
  );
};

export default DealsList;
