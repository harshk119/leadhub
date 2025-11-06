import React from "react";
import { Button, Typography } from "@mui/material";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import { useAppDispatch } from "../../../store/hooks";
import { addActivity } from "../../../store/slices/dealActivities";
import { useParams } from "react-router-dom";
import DisplayMeetings from "../Display/DisplayMeetings";
export default function MeetingsTab() {
  const [meeting, setMeeting] = React.useState("");

  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>();
  const handleAddMeeting = async () => {
    if (!dealId || !meeting.trim()) {
      console.error("Deal ID is missing or note is empty.");
      return;
    }

    dispatch(
      addActivity({
        deal_id: Number(dealId),
        type: "meeting",
        content: meeting,
      })
    );
    setMeeting("");
  };
  return (
    <>
      <Typography variant="h4">Meeting</Typography>
      <TextareaAutosize
        aria-label="Add Meeting"
        value={meeting}
        onChange={(e) => setMeeting(e.target.value)}
        minRows={6}
        style={{
          minWidth: 630,
          marginTop: 10,
          resize: "vertical",
          overflow: "auto",
        }}
      />
      <Button variant="contained" sx={{ mt: 1.5 }} onClick={handleAddMeeting}>
        Add Meeting
      </Button>
      <DisplayMeetings></DisplayMeetings>
    </>
  );
}
