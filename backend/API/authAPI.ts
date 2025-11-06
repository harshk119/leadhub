import * as express from "express";
import * as bodyParser from "body-parser";

import * as crypto from "crypto";
import * as jwt from "jsonwebtoken"; // ✅ added
import { db } from "../db";
import { transporter } from "./dealAPI";

const router = express.Router();

router.use(bodyParser.json());

const otpStore = new Map<string, string>();
const tr = transporter;

// 🔑 Use environment variable ideally
const JWT_SECRET = "d8f9a2f0-91b4-4b6e-a6d2-823d9017ce7f";

/**
 * 📌 Send OTP
 */
router.post("/send-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(email, otp);

  try {
    await tr.sendMail({
      from: "Welcome to Leadhub",
      to: email,
      subject: "Your OTP Code",
      html: `<p>Your OTP is <b>${otp}</b>. It will expire in 5 minutes.</p>`,
    });

    res.json({ email, message: "OTP sent successfully" });
  } catch (error) {
    console.error("❌ Email Error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

/**
 * 📌 Verify OTP and Register User
 */
router.post("/verify-otp-register", (req, res) => {
  const { email, otp, name, password } = req.body;

  if (!email || !otp || !name || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const storedOtp = otpStore.get(email);
  if (!storedOtp || storedOtp !== otp) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const sql = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
  db.run(sql, [name, email, hashedPassword], function (err) {
    if (err) {
      console.error("❌ DB Error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    otpStore.delete(email);

    res.json({
      success: true,
      message: "User registered successfully",
      user: { id: this.lastID, name, email },
    });
  });
});

/**
 * 📌 Login User
 */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email & Password are required" });
  }

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  db.get(
    `SELECT id, name, email FROM users WHERE email = ? AND password = ?`,
    [email, hashedPassword],
    (err, row: any) => {
      if (err) {
        console.error("❌ DB Error:", err);
        return res.status(500).json({ error: "Database error" });
      }

      if (!row) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // ✅ Issue JWT
      const token = jwt.sign(
        { id: row.id, email: row.email, name: row.name },
        JWT_SECRET,
        {
          expiresIn: "1h",
        }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 1000,
      });

      res.json({
        success: true,
        message: "Login successful",
        user: row,
      });
    }
  );
});

/**
 * 📌 Check Seesion if cookie valid user can access site
 */

router.get("/me", (req, res) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ error: "Not Authenticated" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    const { id, email, name } = user;
    res.json({ user: { id, email, name } });
  });
});

/**
 * 📌 Logout user and clear cookie
 */

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out" });
});

export default router;
