import * as React from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import DescriptionIcon from "@mui/icons-material/Description";
import VideocamIcon from "@mui/icons-material/Videocam";
import CheckIcon from "@mui/icons-material/Check";
import MailIcon from "@mui/icons-material/Mail";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CallIcon from "@mui/icons-material/Call";
import { Typography } from "@mui/material";
import MeetingsTab from "./Tabs/MeetingsTab";
import NotesTab from "./Tabs/NotesTab";
import DisplayActivities from "./Display/DisplayActivities";
import TasksTab from "./Tabs/TasksTab";
import CallsTab from "./Tabs/CallsTab";
import AttachmentTab from "./Tabs/AttachmentTab";
import EmailTab from "./Tabs/EmailTab";
export default function DealsListTab() {
  const [value, setValue] = React.useState("1");

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: "100%", typography: "body1" }}>
      <TabContext value={value}>
        <Box>
          <TabList onChange={handleChange}>
            <Tab
              icon={
                <ShowChartIcon sx={{ fontSize: 18 }} /> // Smaller icon
              }
              label={
                <Typography sx={{ fontSize: 14 }}>Activity</Typography> // Smaller label
              }
              value="1"
              iconPosition="start"
              sx={{
                minHeight: "32px",
                minWidth: "80px",
                px: 1,
                py: 0.5,
                textTransform: "none",
              }}
            />

            <Tab
              icon={<DescriptionIcon sx={{ fontSize: 18 }}></DescriptionIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Notes</Typography> // Smaller label
              }
              value="2"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
            <Tab
              icon={<VideocamIcon sx={{ fontSize: 18 }}></VideocamIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Meeting</Typography> // Smaller label
              }
              value="3"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
            <Tab
              icon={<CheckIcon sx={{ fontSize: 18 }}></CheckIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Task</Typography> // Smaller label
              }
              value="4"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
            <Tab
              icon={<CallIcon sx={{ fontSize: 18 }}></CallIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Call</Typography> // Smaller label
              }
              value="5"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
            <Tab
              icon={<MailIcon sx={{ fontSize: 18 }}> </MailIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Email</Typography> // Smaller label
              }
              value="6"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
            <Tab
              icon={<AttachFileIcon sx={{ fontSize: 18 }}></AttachFileIcon>}
              label={
                <Typography sx={{ fontSize: 14 }}>Attachments</Typography> // Smaller label
              }
              value="7"
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
          </TabList>
        </Box>
        <TabPanel value="1">
          <DisplayActivities></DisplayActivities>
        </TabPanel>
        <TabPanel value="2">
          <NotesTab></NotesTab>
        </TabPanel>
        <TabPanel value="3">
          <MeetingsTab></MeetingsTab>
        </TabPanel>
        <TabPanel value="4">
          <TasksTab></TasksTab>
        </TabPanel>
        <TabPanel value="5">
          <CallsTab></CallsTab>
        </TabPanel>
        <TabPanel value="6">
          <EmailTab></EmailTab>
        </TabPanel>
        <TabPanel value="7">
          <AttachmentTab></AttachmentTab>
        </TabPanel>
      </TabContext>
    </Box>
  );
}
