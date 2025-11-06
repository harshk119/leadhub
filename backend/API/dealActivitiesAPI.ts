import * as express from "express";
import * as multer from "multer";
import * as path from "path";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";

const router = express.Router({ mergeParams: true });
const uploadPath = path.resolve(__dirname, "../uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

export const upload = multer({ storage });
// --- Add activity (with optional file) ---
router.post("/", authenticateToken, upload.single("file"), (req, res) => {
  const dealId = req.params.deal_id; // ✅ matches server.ts
  const { type, content } = req.body;
  const created_by = (req as any).user?.name || "system";

  const attachment_url = req.file ? `/uploads/${req.file.filename}` : null;

  const sql = `
    INSERT INTO deal_activities
    (deal_id, activity_type, content, attachment_url, created_by, date, time)
    VALUES (?, ?, ?, ?, ?, DATE('now'), TIME('now'))
  `;

  db.run(
    sql,
    [dealId, type, content, attachment_url, created_by],
    function (err) {
      if (err) {
        console.error("Insert error:", err);
        return res.status(500).json({ message: "Failed to add activity" });
      }

      return res.status(201).json({
        id: this.lastID,
        deal_id: dealId,
        type,
        content,
        attachment_url,
        created_by,
        date: new Date().toISOString().split("T")[0],
        time: new Date().toTimeString().split(" ")[0],
      });
    }
  );
});

// --- Fetch activities ---
router.get("/", authenticateToken, (req, res) => {
  const dealId = req.params.deal_id; // ✅ matches server.ts
  const type = req.query.type;

  let sql = `SELECT * FROM deal_activities WHERE deal_id = ?`;
  const params: any[] = [dealId];

  if (type) {
    sql += ` AND activity_type = ?`;
    params.push(type);
  }

  sql += ` ORDER BY id DESC`;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("Fetch error:", err);
      return res.status(500).json({ message: "Failed to fetch activities" });
    }
    return res.status(200).json(rows);
  });
});

export default router;
