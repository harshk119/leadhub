import * as express from "express";
import { db } from "../db";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

router.post("/",authenticateToken, (req, res) => {
  const { meeting, username } = req.body;
  if (!meeting) {
    return res.status(400).json({ error: "Meeting required" });
  }
  const now = new Date();
  const date = now.toISOString().split("T")[0];
  const time = now.toTimeString().split(" ")[0];
  const sql = `INSERT INTO meetings (meeting,date,time,username) VALUES (?,?,?,?)`;
  const params = [meeting, date, time, username];
  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to insert meeting:", err.message);
    }
    return res
      .status(201)
      .json({ id: this.lastID, meeting, date, time, username });
  });
});

router.get("/",authenticateToken, (req, res) => {
  const sql = `SELECT * FROM meetings ORDER BY id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch meeting:", err);
      res.status(500).json({ message: "Failed to fetch meetings" });
    } else {
      res.status(200).json(rows);
    }
  });
});

export default router;
