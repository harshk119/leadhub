import React from "react";
import { Button, Typography } from "@mui/material";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import { useAppDispatch } from "../../../store/hooks";
import { addActivity } from "../../../store/slices/dealActivities";
import { useParams } from "react-router-dom";
import DisplayCalls from "../Display/DisplayCalls";

export default function CallsTab() {
  const [call, setCall] = React.useState("");

  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>();
  const handleAddCall = async () => {
    if (!dealId || !dealId.trim()) {
      console.error("Deal ID is missing or note is empty.");
      return;
    }

    dispatch(
      addActivity({
        deal_id: Number(dealId),
        type: "call",
        content: call,
      })
    );
    setCall("");
  };
  return (
    <>
      <Typography variant="h4">Call</Typography>
      <TextareaAutosize
        aria-label="Add Call"
        value={call}
        onChange={(e) => setCall(e.target.value)}
        minRows={6}
        style={{
          minWidth: 630,
          marginTop: 10,
          resize: "vertical",
          overflow: "auto",
        }}
      />
      <Button variant="contained" sx={{ mt: 1.5 }} onClick={handleAddCall}>
        Add Call
      </Button>
      <DisplayCalls></DisplayCalls>
    </>
  );
}
