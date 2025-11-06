import React from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Typography, Box } from "@mui/material";
import { fetchActivities } from "../../../store/slices/dealActivities";
import DescriptionIcon from "@mui/icons-material/Description";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VideocamIcon from "@mui/icons-material/Videocam";
import CheckIcon from "@mui/icons-material/Check";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CallIcon from "@mui/icons-material/Call";

import { useParams } from "react-router-dom";

const DisplayActivities = () => {
  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>(); // 👈 get dealId from route
  const { activities, loading, error } = useAppSelector(
    (state) => state.dealActivities // 👈 use correct slice
  );

  React.useEffect(() => {
    if (dealId) {
      dispatch(fetchActivities({ dealId: Number(dealId) })); // 👈 pass dealId
    }
  }, [dispatch, dealId]);

  if (loading) return <p>Loading Activities...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <>
      {activities.map((activity: any) => (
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
            {activity.activity_type === "note" && (
              <DescriptionIcon sx={{ fontSize: 16 }} />
            )}
            {activity.activity_type === "meeting" && (
              <VideocamIcon sx={{ fontSize: 16 }} />
            )}
            {activity.activity_type === "task" && (
              <CheckIcon sx={{ fontSize: 16 }} />
            )}
            {activity.activity_type === "attachment" && (
              <AttachFileIcon sx={{ fontSize: 16 }} />
            )}
            {activity.activity_type === "call" && (
              <CallIcon sx={{ fontSize: 16 }} />
            )}{" "}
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

export default DisplayActivities;
