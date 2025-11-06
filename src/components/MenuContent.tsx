import { NavLink } from "react-router-dom";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Collapse from "@mui/material/Collapse";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import AnalyticsRoundedIcon from "@mui/icons-material/AnalyticsRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import HelpRoundedIcon from "@mui/icons-material/HelpRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { useState } from "react";

export default function MenuContent() {
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({});
  const toggleMenu = (text: string) => {
    setOpenMenus((prev) => ({ ...prev, [text]: !prev[text] }));
  };
  const mainListItems = [
    { text: "Home", icon: <HomeRoundedIcon />, path: "/" },
    {
      text: "CRM",
      icon: <CallRoundedIcon />,
      children: [
        { text: "Deals", path: "/dashboard/deals" },
        { text: "Leads", path: "/dashboard/leads" },
        { text: "Lookups", path: "/dashboard/lookups" },
      ],
    },

    {
      text: "Clients",
      icon: <PeopleRoundedIcon />,
      path: "/dashboard/clients",
    },
    {
      text: "Tasks",
      icon: <AssignmentRoundedIcon />,
      path: "/dashboard/tasks",
    },
  ];

  const secondaryListItems = [
    { text: "Settings", icon: <SettingsRoundedIcon /> },
    { text: "About", icon: <InfoRoundedIcon /> },
    { text: "Feedback", icon: <HelpRoundedIcon /> },
  ];
  return (
    <Stack sx={{ flexGrow: 1, p: 1, justifyContent: "space-between" }}>
      <List dense>
        {mainListItems.map((item, index) => (
          <div key={index}>
            <ListItem disablePadding sx={{ display: "block" }}>
              <ListItemButton
                component={item.path ? NavLink : "button"}
                to={item.path}
                onClick={() => item.children && toggleMenu(item.text)}
                sx={{
                  "&.active": {
                    backgroundColor: "action.selected",
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
                {item.children &&
                  (openMenus[item.text] ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>
            </ListItem>

            {item.children && (
              <Collapse in={openMenus[item.text]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding dense>
                  {item.children.map((child, idx) => (
                    <ListItem key={idx} disablePadding sx={{ pl: 4 }}>
                      <ListItemButton component={NavLink} to={child.path}>
                        <ListItemText primary={child.text} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}
          </div>
        ))}
      </List>

      <List dense>
        {secondaryListItems.map((item, index) => (
          <ListItem key={index} disablePadding sx={{ display: "block" }}>
            <ListItemButton>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
