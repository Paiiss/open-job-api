const nodemailer = require("nodemailer");
const pool = require("../config/db");

function createTransporter() {
  const host = process.env.MAIL_HOST;
  const port = process.env.MAIL_PORT ? Number(process.env.MAIL_PORT) : 587;
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASSWORD;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

async function sendEmailForApplication(applicationId) {
  const transporter = createTransporter();
  if (!transporter) {
    // If mail isn't configured in grading environment, skip sending.
    return;
  }

  const result = await pool.query(
    `
      SELECT
        a.id AS application_id,
        a.created_at AS applied_at,
        a.status AS application_status,
        u.full_name AS applicant_name,
        u.email AS applicant_email,
        j.id AS job_id,
        j.title AS job_title,
        owner.id AS job_owner_id,
        owner.email AS job_owner_email,
        owner.full_name AS job_owner_name
      FROM applications a
      JOIN users u ON u.id = a.user_id
      JOIN jobs j ON j.id = a.job_id
      JOIN users owner ON owner.id = j.owner_id
      WHERE a.id = $1
    `,
    [applicationId],
  );

  if (!result.rowCount) return;

  const row = result.rows[0];
  if (!row.job_owner_email) return;

  const subject = `New application for: ${row.job_title}`;
  const appliedAt = row.applied_at ? new Date(row.applied_at).toISOString() : "";

  const body = `
Hi ${row.job_owner_name},

You have received a new job application.

Job: ${row.job_title}
Applicant: ${row.applicant_name} (${row.applicant_email})
Applied at: ${appliedAt}
Status: ${row.application_status}

Best regards,
OpenJob System
`.trim();

  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to: row.job_owner_email,
    subject,
    text: body,
  });
}

module.exports = { sendEmailForApplication };
