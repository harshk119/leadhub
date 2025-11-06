import * as express from "express";
import * as path from "path";
import * as multer from "multer";
import * as fs from "fs";
import { db } from "../db";
import * as nodemailer from "nodemailer";
import { authenticateToken } from "../../src/middleware/authenticateToken";
const router = express.Router();

const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: "hkotecha891@gmail.com",
    pass: "tvyo zsyy bbmx wkvk",
  },
});

const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

router.post("/send-email/:id", authenticateToken, (req, res) => {
  const leadId = req.params.id;
  db.get("SELECT * FROM leads WHERE id = ?", [leadId], (err, row: any) => {
    if (err) {
      console.error("Failed to fetch lead for email:", err);
      return res.status(500).json({ message: "Error fetching lead for email" });
    }
    if (!row) {
      return res.status(404).json({ message: "Lead not found" });
    }
    // const lead = row as { name: string; role: string; email_address: string };

    const mailOptions = {
      from: "hkotecha891@gmail.com",
      to: row.email_address,
      subject: "Follow-up from LeadHub Lead",
      text: `Hello ${row.name} , Welcome to LeadHub , Your role is ${row.role}`,
    };
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log("Error sending email: ", error);
        return res.status(500).json({ message: "Failed to send mail" });
      }
      console.log("Email sent to :", row.email_address, info.response);
      res.status(200).json({ message: "Mail sent successfully" });
    });
  });
});
router.post(
  "/upload",
  authenticateToken,
  upload.single("image"),
  (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No Image uploaded" });
    res.json({ filename: req.file.filename });
  }
);

//for adding lead
router.post("/", authenticateToken, (req, res) => {
  const lead = req.body;
  const insertLead = `INSERT INTO leads(name,email_address,role,lead,phone_number,contact_name,company_name,create_date,image)VALUES(?,?,?,?,?,?,?,?,?)`;
  const params = [
    lead.name,
    lead.email,
    lead.role,
    lead.lead,
    lead.phoneNumber,
    lead.contactName,
    lead.companyName,
    lead.createDate,
    lead.image,
  ];
  db.run(insertLead, params, function (err) {
    if (err) {
      console.error("Failed to insert lead", err);
      res.status(500).json({ message: "Failed to save lead" });
    } else {
      console.log(`Lead inserted with ID ${this.lastID}`);
      res.status(201).json({ id: this.lastID, ...lead, image: lead.image });
      db.get("SELECT * FROM leads WHERE id = ?", [this.lastID], (err, row) => {
        console.log("Inserted lead row:", row);
      });
    }
  });
});

// for fetching leads
router.get("/", authenticateToken, (req, res) => {
  const selectLead = `SELECT * FROM leads ORDER BY id`;
  db.all(selectLead, [], (err, rows) => {
    if (err) {
      console.error("Failed to fetch leads:", err);
      res.status(500).json({ message: "Failed to fetch leads" });
    } else {
      res.status(200).json(rows);
    }
  });
});

//For fetching data inside form while editing
router.get("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  const sql = `SELECT * FROM leads  WHERE id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error("Failed to fetch lead:", err);
      res.status(500).json({ message: "Failed to fetch lead" });
    } else if (!row) {
      res.status(404).json({ message: "Lead not found" });
    } else {
      res.status(200).json(row);
    }
  });
});

//For Update
router.put("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  const lead = req.body;

  const sql = `UPDATE leads SET 
    name = ?, email_address = ?, role = ?, lead = ?, phone_number = ?, 
    contact_name = ?, company_name = ?, create_date = ?,image=?
    WHERE id = ?`;

  const params = [
    lead.name,
    lead.email,
    lead.role,
    lead.lead,
    lead.phoneNumber,
    lead.contactName,
    lead.companyName,
    lead.createDate,
    lead.image,
    id,
  ];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("Failed to update lead", err);
      res.status(500).json({ message: "Failed to update lead" });
    } else {
      res.status(200).json({ id: Number(id), ...lead });
    }
  });
});

//For Delete
router.delete("/:id", authenticateToken, (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM leads WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});
export default router;

// import * as express from "express";
// import { db } from "../db";
// import * as multer from "multer";
// import * as path from "path";
// import * as fs from "fs";
// const router = express.Router();

// // Ensure uploads folder exists
// const uploadDir = path.join(__dirname, "../uploads");
// if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// // Configure Multer
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadDir);
//   },
//   filename: function (req, file, cb) {
//     const uniqueName = Date.now() + "-" + file.originalname;
//     cb(null, uniqueName);
//   },
// });
// const upload = multer({ storage });

// //for adding lead
// router.post("/", upload.single("image"), (req, res) => {
//   const lead = req.body;
//   const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
//   const insertLead = `INSERT INTO leads(name,email_address,role,lead,phone_number,contact_name,company_name,create_date,image)VALUES(?,?,?,?,?,?,?,?,?)`;
//   const params = [
//     lead.name,
//     lead.email,
//     lead.role,
//     lead.lead,
//     lead.phoneNumber,
//     lead.contactName,
//     lead.companyName,
//     lead.createDate,
//     imageUrl,
//   ];
//   db.run(insertLead, params, function (err) {
//     if (err) {
//       console.error("Failed to insert lead", err);
//       res.status(500).json({ message: "Failed to save lead" });
//     } else {
//       console.log(`Lead inserted with ID ${this.lastID}`);
//       res.status(201).json({ id: this.lastID, ...lead, image: imageUrl });
//     }
//   });
// });

// // for fetching leads
// router.get("/", (req, res) => {
//   const selectLead = `SELECT * FROM leads ORDER BY id`;
//   db.all(selectLead, [], (err, rows) => {
//     if (err) {
//       console.error("Failed to fetch leads:", err);
//       res.status(500).json({ message: "Failed to fetch leads" });
//     } else {
//       res.status(200).json(rows);
//     }
//   });
// });

// //For fetching data inside form while editing
// router.get("/:id", (req, res) => {
//   const id = req.params.id;
//   const sql = `SELECT * FROM leads  WHERE id = ?`;

//   db.get(sql, [id], (err, row) => {
//     if (err) {
//       console.error("Failed to fetch lead:", err);
//       res.status(500).json({ message: "Failed to fetch lead" });
//     } else if (!row) {
//       res.status(404).json({ message: "Lead not found" });
//     } else {
//       res.status(200).json(row);
//     }
//   });
// });

// //For Update
// router.put("/:id", upload.single("image"), (req, res) => {
//   const id = req.params.id;
//   const lead = req.body;
//   const imageUrl = req.file ? `/uploads/${req.file.filename}` : lead.image;

//   const sql = `UPDATE leads SET
//     name = ?, email_address = ?, role = ?, lead = ?, phone_number = ?,
//     contact_name = ?, company_name = ?, create_date = ?, image = ?
//     WHERE id = ?`;

//   const params = [
//     lead.name,
//     lead.email,
//     lead.role,
//     lead.lead,
//     lead.phoneNumber,
//     lead.contactName,
//     lead.companyName,
//     lead.createDate,
//     imageUrl,
//     id,
//   ];

//   db.run(sql, params, function (err) {
//     if (err) {
//       console.error("Failed to update lead", err);
//       res.status(500).json({ message: "Failed to update lead" });
//     } else {
//       res.status(200).json({ id: Number(id), ...lead });
//     }
//   });
// });

// //For Delete
// router.delete("/:id", (req, res) => {
//   const id = req.params.id;
//   db.run("DELETE FROM leads WHERE id = ?", [id], function (err) {
//     if (err) {
//       return res.status(500).json({ error: err.message });
//     }
//     res.json({ success: true });
//   });
// });
// export default router;
