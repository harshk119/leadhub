import { styled } from "@mui/material/styles";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import MuiDrawer, { drawerClasses } from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import { Avatar } from "@mui/material";
import { useNavigate } from "react-router-dom";

import SelectContent from "./SelectContent";
import MenuContent from "./MenuContent";
import CardAlert from "./CardAlert";
import OptionsMenu from "./OptionsMenu";

import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { logout } from "../store/slices/authSlice";
import { Skeleton } from "@mui/material"; // ✅ 1. Import the Skeleton component

const drawerWidth = 240;

const Drawer = styled(MuiDrawer)({
  width: drawerWidth,
  flexShrink: 0,
  boxSizing: "border-box",
  [`& .${drawerClasses.paper}`]: {
    width: drawerWidth,
    boxSizing: "border-box",
  },
});

const SideMenu = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  // ✅ 2. Get sessionLoading along with the user
  const { user, sessionLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login"); // redirect immediately
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: "none", md: "block" },
        [`& .${drawerClasses.paper}`]: {
          backgroundColor: "background.paper",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          mt: "calc(var(--template-frame-height, 0px) + 4px)",
          p: 1.5,
        }}
      >
        <SelectContent />
      </Box>

      <Divider />

      <Box
        sx={{
          overflow: "auto",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MenuContent />
        <CardAlert />
      </Box>

      <Stack
        direction="row"
        sx={{
          p: 2,
          gap: 1,
          alignItems: "center",
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        {/* ✅ 3. Add conditional rendering for the user profile section */}
        {sessionLoading ? (
          <>
            <Skeleton variant="circular" width={36} height={36} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Skeleton variant="text" width="80%" />
            </Box>
          </>
        ) : (
          <>
            <Avatar
              sizes="medium"
              alt={user?.name || "User"}
              src="/static/images/avatar/7.jpg"
              sx={{ width: 36, height: 36 }}
            />
            <Box
              sx={{
                mr: "auto",
                minWidth: 0,
                maxWidth: "calc(100% - 48px)",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 510,
                  lineHeight: "16px",
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                }}
              >
                {user?.name || "Guest"}
              </Typography>
            </Box>

            <OptionsMenu onLogout={handleLogout} />
          </>
        )}
      </Stack>
    </Drawer>
  );
};

export default SideMenu;
