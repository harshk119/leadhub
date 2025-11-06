import React from "react";
import { Button, Typography } from "@mui/material";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import { useAppDispatch } from "../../../store/hooks";
import { addActivity } from "../../../store/slices/dealActivities";
import DisplayTasks from "../Display/DisplayTasks";
import { useParams } from "react-router-dom";
export default function TasksTab() {
  const [task, setTask] = React.useState("");

  const dispatch = useAppDispatch();
  const { dealId } = useParams<{ dealId: string }>();
  const handleAddTask = async () => {
    if (!dealId || !task.trim()) {
      console.error("Deal ID is missing or note is empty.");
      return;
    }

    dispatch(
      addActivity({
        deal_id: Number(dealId),
        type: "task",
        content: task,
      })
    );
    setTask("");
  };
  return (
    <>
      <Typography variant="h4">Task</Typography>
      <TextareaAutosize
        aria-label="Add Task"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        minRows={6}
        style={{
          minWidth: 630,
          marginTop: 10,
          resize: "vertical",
          overflow: "auto",
        }}
      />
      <Button variant="contained" sx={{ mt: 1.5 }} onClick={handleAddTask}>
        Add Task
      </Button>
      <DisplayTasks></DisplayTasks>
    </>
  );
}
