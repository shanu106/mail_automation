import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateEmail(first_name,last_name,job_title, company_name, email, industry, company_website) {
  const prompt = `
  You are an expert B2B outreach writer. Write a short, friendly, concise cold email (3–5 sentences plus one call-to-action) for the lead below. Keep it personalized, professional, and no more than 120 words. Use the lead's name and company. Use a casual tone for startups and a slightly formal tone for enterprise (if company_size > 5000 use formal).

Lead:
- first_name: ${first_name}
- last_name: ${last_name}
- job_title: ${job_title}$
- company_name: ${company_name}
- industry: ${industry}
- company_website: ${company_website}

Product:
- product_name: Acme AI Assistant
- product_one_line: "automates your team’s report generation and saves 10+ hours/week."

Instructions:
- Mention a likely pain related to their industry (e.g., "manual reporting" for finance/ops).
- Include a one-line value proposition and a simple CTA: propose a 15-min demo or ask one qualifying question.
- End with the sender name and company.
- Provide a suggested subject line (max 8 words) and a plain-text email body.

Format:
  subject: ...
  body: ...
  
  `;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const response = completion.choices[0].message.content;

  // Split into subject & body
  const [subjectLine, ...bodyLines] = response.split("\n");
  const subject = subjectLine.replace("Subject:", "").trim();
  const body = bodyLines.join("\n").replace("Body:", "").trim();

  return { subject, body };
}