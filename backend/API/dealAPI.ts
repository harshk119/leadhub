import * as express from "express";
import { db } from "../db"; // adjust path
import * as nodemailer from "nodemailer";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

export const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: "hkotecha891@gmail.com",
    pass: "tvyo zsyy bbmx wkvk",
  },
});

router.post("/send-email/:id", authenticateToken, (req, res) => {
  const dealID = req.params.id;
  db.get("SELECT * FROM deals WHERE id = ?", [dealID], (err, row: any) => {
    if (err) {
      console.log("Failed to fetch deal for email", err);
      return res
        .status(500)
        .json({ message: "Failed to fetch deal for email" });
    }
    if (!row) {
      return res.status(404).json({ message: "Deal not found" });
    }

    const mailOptions = {
      from: "hkotecha891@gmail.com",
      to: row.email_address,
      subject: "Follow-up from LeadHub Deal",
      text: `Hello ${row.contact_name}, Welcome to LeadHub , This is to confirm your Deal Name ${row.deal_name} `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log("Error sending email :", error.message);
        return res.status(500).json({ message: "Failed to send mail" });
      }
      console.log("Email sent to :", row.email_address, info.response);
      res.status(200).json({ message: "Mail sent successfully" });
    });
  });
});

//For adding data
router.post("/", authenticateToken, (req, res) => {
  const deal = req.body;

  const sql = `INSERT INTO deals(deal_owner,contact_name,deal_name,phone_number,email_address,deal_amount,currency,deal_code,deal_type,category,probability,expected_revenue,lead_source,campaign_source,create_date,close_date,start_time,close_time,stage,priority)VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [
    deal.dealOwner,
    deal.contactName,
    deal.dealName,
    deal.phoneNumber,
    deal.email,
    parseFloat(deal.dealAmount),
    deal.currency,
    deal.dealCode,
    deal.dealType,
    deal.category,
    deal.probability ? parseFloat(deal.probability) : null,
    deal.expectedRevenue ? parseFloat(deal.expectedRevenue) : null,
    deal.leadSource,
    deal.campaign,
    deal.createDate,
    deal.closeDate,
    deal.startTime,
    deal.closeTime,
    deal.stage,
    deal.priority,
  ];
  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to insert deal", err);
      res.status(500).json({ message: "Failed to save deal" });
    } else {
      console.log(`Deal inserted with ID ${this.lastID}`);
      res.status(201).json({ id: this.lastID, ...deal });
    }
  });
});

//For fetching details in deal table
router.get("/", authenticateToken, (req, res) => {
  const sql = `SELECT * FROM deals ORDER BY id`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch deals:", err);
      res.status(500).json({ message: "Failed to fetch deals" });
    } else {
      res.status(200).json(rows);
    }
  });
});

//For Deleting data
router.delete("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM deals WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

//For Unique Email
// router.get("/check-email", authenticateToken, async (req, res) => {
//   const { email } = req.query;
//   if (!email) {
//     return res.status(400).json({ error: "Email is required" });
//   }
//   try {
//     const isUnique = await new Promise<boolean>((resolve, reject) => {
//       db.get(
//         "SELECT * FROM deals WHERE email_address = ?",
//         [email],
//         (err, row) => {
//           if (err) return reject(err);
//           resolve(!row); // If no row found → unique
//         }
//       );
//     });
//     res.json({ isUnique });
//   } catch (error) {
//     console.error("DB error:", error);
//     res.status(500).json({ error: "Server error" });
//   }
// });
router.get("/check-email", authenticateToken, async (req, res) => {
  const { email, id } = req.query;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const isUnique = await new Promise<boolean>((resolve, reject) => {
      db.get(
        "SELECT id FROM deals WHERE email_address = ?",
        [email],
        (err, row: any) => {
          if (err) return reject(err);

          // ✅ If row exists but it’s the same id → still unique
          if (row && id && Number(row.id) === Number(id)) {
            return resolve(true);
          }

          resolve(!row); // true if no row found
        }
      );
    });

    res.json({ isUnique });
  } catch (error) {
    console.error("DB error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

//For fetching data inside form while editing
router.get("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  const sql = `SELECT * FROM deals WHERE id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error("Failed to fetch deal:", err);
      res.status(500).json({ message: "Failed to fetch deal" });
    } else if (!row) {
      res.status(404).json({ message: "Deal not found" });
    } else {
      res.status(200).json(row);
    }
  });
});

//For Update
router.put("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  const deal = req.body;

  const sql = `UPDATE deals SET 
    deal_owner = ?, contact_name = ?, deal_name = ?, phone_number = ?, email_address = ?, 
    deal_amount = ?, currency = ?, deal_code = ?, deal_type = ?, category = ?, 
    probability = ?, expected_revenue = ?, lead_source = ?, campaign_source = ?, 
    create_date = ?, close_date = ?, start_time = ?, close_time = ?, stage = ?, priority = ? 
    WHERE id = ?`;

  const params = [
    deal.dealOwner,
    deal.contactName,
    deal.dealName,
    deal.phoneNumber,
    deal.email,
    parseFloat(deal.dealAmount),
    deal.currency,
    deal.dealCode,
    deal.dealType,
    deal.category,
    deal.probability ? parseFloat(deal.probability) : null,
    deal.expectedRevenue ? parseFloat(deal.expectedRevenue) : null,
    deal.leadSource,
    deal.campaign,
    deal.createDate,
    deal.closeDate,
    deal.startTime,
    deal.closeTime,
    deal.stage,
    deal.priority,
    id,
  ];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to update deal", err);
      res.status(500).json({ message: "Failed to update deal" });
    } else {
      res.status(200).json({ id: Number(id), ...deal });
    }
  });
});

export default router;
