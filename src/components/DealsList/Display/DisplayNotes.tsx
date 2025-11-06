import React from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Typography, Box } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { fetchActivities } from "../../../store/slices/dealActivities";
import { useParams } from "react-router-dom";

const DisplayNotes = () => {
  const dispatch = useAppDispatch();
  const { activities, loading, error } = useAppSelector(
    (state) => state.dealActivities
  );
  const { dealId } = useParams<{ dealId: string }>();

  React.useEffect(() => {
    if (dealId) {
      // ✅ only fetch notes for this deal
      dispatch(fetchActivities({ dealId: Number(dealId), type: "note" }));
    }
  }, [dispatch, dealId]);

  if (loading) return <p>Loading Notes...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <>
      {activities.map((activity:any) => (
        <Box
          key={activity.id}
          sx={{
            minWidth: "80px",
            mt: 2,
            px: 1,
            py: 0.5,
            backgroundColor: "whitesmoke",
            borderRadius: 2,
            wordBreak: "break-word",
            overflowWrap: "break-word",
          }}
        >
          <Typography
            sx={{
              fontSize: 18,
              fontWeight: "semi-bold",
              fontFamily: "cursive",
            }}
          >
            {activity.content}
          </Typography>
          <Typography sx={{ fontSize: 16, color: "gray", mt: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 15, mr: 0.5 }} />
            {activity.date} at {activity.time} by {activity.created_by}
          </Typography>
        </Box>
      ))}
    </>
  );
};

export default DisplayNotes;
