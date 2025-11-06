import * as express from "express";
import { initTables } from "./db";
import * as cors from "cors";
import * as bodyParser from "body-parser";
import * as path from "path";
import * as cookieParser from "cookie-parser";
import * as fs from "fs";
// Routes
import dealRoutes from "./API/dealAPI";
import leadRoutes from "./API/leadAPI";
import lookupRoutes from "./API/lookupsAPI";
import lookupValuesRoutes from "./API/lookupValuesAPI";
import notesRoutes from "./API/notesAPI";
import activityRoutes from "./API/activityAPI";
import meetingRoutes from "./API/meetingAPI";
import tasksRoutes from "./API/tasksAPI";
import callsRoutes from "./API/callsAPI";
import authRoutes from "./API/authAPI";
import dealAcivityRoutes from "./API/dealActivitiesAPI";

const app = express();

app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(bodyParser.json());
initTables();

const uploadPath = path.join(__dirname, "uploads"); // backend/uploads
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

// Serve uploads folder statically
app.use("/uploads", express.static(uploadPath));
console.log("Serving uploads from:", uploadPath);

// ✅ API Routes
app.use("/api/deals", dealRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/lookups", lookupRoutes);
app.use("/api/lookup-values", lookupValuesRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/calls", callsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/deals/:deal_id/activities", dealAcivityRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
