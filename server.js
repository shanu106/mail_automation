import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { generateEmail } from "./utils/openai.js";
import { sendEmail } from "./utils/mailer.js";
import fs from "fs";
import {getSheetData} from "./utils/sheet.js"
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.send("AI Cold Email API is running 🚀");
});

// Main endpoint
app.post("/send-email", async (req, res) => {
  try {
    const { first_name,last_name,job_title, company_name, email, industry, company_website } = req.body;

    console.log(`📩 Preparing to send email to ${company_name}...`);
    if (!email || !first_name || !company_name) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // 1️⃣ Generate email content with OpenAI
    const emailContent = await generateEmail(first_name,last_name,job_title, company_name, email, industry, company_website);

    // 2️⃣ Send the email
    await sendEmail(email, emailContent.subject, emailContent.body);

    // 3️⃣ Return success response
    console.log(`✅ Email sent to ${email}`);
    res.status(200).json({
      message: "Email sent successfully",
      recipient: email,
      content: emailContent,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to send email" });
  }
});
app.post("/send-bulk", async (req, res) => {
  try {
    const { contacts } = req.body;
    console.log(Array.isArray(contacts))
    if (!contacts || !Array.isArray(contacts)) {
      return res.status(400).json({ error: "contacts array required" });
    }

    const results = [];

    for (const contact of contacts) {
      const { first_name, company_name, email, industry } = contact;

      if (!email || !first_name || !company_name) {
        results.push({ email, status: "❌ Missing required fields" });
        continue;
      }

      try {
        // Generate personalized email
        const emailContent = await generateEmail(first_name, company_name, industry);

        // Send email
        await sendEmail(email, emailContent.subject, emailContent.body);

        results.push({ email, status: "✅ Sent", subject: emailContent.subject });
      } catch (err) {
        console.error("Failed to send:", email, err.message);
        results.push({ email, status: "❌ Failed", error: err.message });
      }

      // Optional: Delay to avoid Gmail rate limits (recommended)
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    res.json({
      total: contacts.length,
      sent: results.filter((r) => r.status === "✅ Sent").length,
      failed: results.filter((r) => r.status === "❌ Failed").length,
      details: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Bulk email process failed" });
  }
});
app.get("/send-bulk-from-sheet", async (req, res) => {
  const sheetId = req.query.sheetId;
  const range = req.query.range || "Sheet1!A1:G100";
  const contacts = await getSheetData(sheetId, range);

  req.body = { contacts };
  app._router.handle(req, res, require("express/lib/router").route("POST", "/send-bulk"));
});

// Run server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));