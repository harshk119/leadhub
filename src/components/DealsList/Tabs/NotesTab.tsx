import React from "react";
import { Button, Typography } from "@mui/material";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useParams } from "react-router-dom";
useAppSelector;
import DisplayNotes from "../Display/DisplayNotes";
import { addActivity } from "../../../store/slices/dealActivities";
export default function NotesTab() {
  const [note, setNote] = React.useState("");
  // const userPayload = (req as any).user;
  // const username = userPayload.name;
  const dispatch = useAppDispatch();
  
  const { dealId } = useParams<{ dealId: string }>();
  // const handleAddNote = async () => {
  //   if (!note.trim()) return;

  //   // First, dispatch the note creation
  //   const noteResult = await dispatch(addNote({ note }));

  //   // Then, if the note was added successfully, dispatch the activity
  //   if (addNote.fulfilled.match(noteResult)) {
  //     dispatch(
  //       addActivity({
  //         type: "note",
  //         content: note,
  //         user: null, // or your logged-in user
  //       })
  //     );
  //   }
  //   dispatch(fetchNote());
  //   setNote("");
  // };
  const handleAddNote = () => {
    if (!dealId || !note.trim()) {
      console.error("Deal ID is missing or note is empty.");
      return;
    }

    dispatch(
      addActivity({
        deal_id: Number(dealId),
        type: "note",
        content: note,
        
      })
    );
    setNote("");
  };

  return (
    <>
      <Typography variant="h4">Notes</Typography>
      <TextareaAutosize
        aria-label="Add Notes"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        minRows={6}
        style={{
          minWidth: 630,
          marginTop: 10,
          resize: "vertical",
          overflow: "auto",
        }}
      />
      <Button variant="contained" sx={{ mt: 1.5 }} onClick={handleAddNote}>
        Add Note
      </Button>
      <DisplayNotes></DisplayNotes>
    </>
  );
}
