import React from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Typography, Box } from "@mui/material";
import { useParams } from "react-router-dom";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { fetchActivities } from "../../../store/slices/dealActivities";
const DisplayTasks = () => {
  const dispatch = useAppDispatch();
  const { activities, loading, error } = useAppSelector(
    (state) => state.dealActivities
  );
  const { dealId } = useParams<{ dealId: string }>();
  React.useEffect(() => {
    if (dealId) {
      // ✅ only fetch notes for this deal
      dispatch(fetchActivities({ dealId: Number(dealId), type: "task" }));
    }
  }, [dispatch, dealId]);

  if (loading) return <p>Loading Tasks</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  return (
    <>
      {activities.map((task: any) => (
        <Box
          key={task.id}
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
            {task.content}
          </Typography>
          <Typography sx={{ fontSize: 16, color: "gray", mt: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 15, mr: 0.5 }}></AccessTimeIcon>
            {task.date} at {task.time} by {task.created_by}
          </Typography>
        </Box>
      ))}
    </>
  );
};

export default DisplayTasks;
