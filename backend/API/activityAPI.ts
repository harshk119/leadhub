import * as express from "express";
import { db } from "../db"; // Adjust path to your db.ts
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

router.get("/",authenticateToken, (req, res) => {
  const sql = "SELECT * FROM activities ORDER BY id DESC";
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: "Failed to fetch activities" });
    } else {
      res.json(rows);
    }
  });
});

router.post("/",authenticateToken, (req, res) => {
  const { type, content, user } = req.body;

  if (!type || !content) {
    return res.status(400).json({ error: "Type and content are required" });
  }

  const insertQuery = `
    INSERT INTO activities (type, content, username)
    VALUES (?, ?, ?)
  `;

  db.run(insertQuery, [type, content, user ?? null], function (err) {
    if (err) {
      console.error("❌ Error inserting activity:", err.message);
      return res.status(500).json({ error: "Failed to add activity" });
    }
  });
});

export default router;
