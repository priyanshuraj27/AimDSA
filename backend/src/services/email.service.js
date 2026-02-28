import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const getWelcomeEmailTemplate = (fullName) => {
  const name = fullName && fullName.trim() ? fullName.trim() : "there";
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0; background-color: #f9f9f9; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border: 1px solid #eaeaea; }
        .header { background: #000000; padding: 30px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 2px; }
        .content { padding: 40px; }
        .content p { margin: 16px 0; color: #555555; font-size: 15px; }
        .content a { color: #007bff; text-decoration: none; }
        .content strong { color: #1a1a1a; }
        .signature { margin-top: 28px; }
        .signature p { margin: 4px 0; color: #555555; }
        .footer { padding: 30px; text-align: center; font-size: 13px; color: #888888; background: #fafafa; border-top: 1px solid #eaeaea; }
        .footer a { color: #007bff; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>AIMDSA</h1>
        </div>
        <div class="content">
          <p>Hi ${name},</p>
          <p>Welcome to AIM DSA! I'm really excited to have you here.</p>
          <p>We're building AIM DSA to make DSA practice more effective, structured, and motivating. Since you're one of our early users, your experience and feedback are extremely important to us.</p>
          <p>On the platform you can solve questions <strong>company-wise</strong>, take <strong>mock interviews</strong>, and create your <strong>custom sheets</strong> and plans. Explore and build a routine that works for you.</p>
          <p>If you face any issues, have suggestions, or want new features, please feel free to share your thoughts anytime at <a href="mailto:feedback@aimdsa.me"><strong>feedback@aimdsa.me</strong></a>. Every message is read carefully and helps us improve the platform.</p>
          <p>Thanks again for joining AIM DSA. Looking forward to your feedback and wishing you the best in your coding journey!</p>
          <div class="signature">
            <p>Best regards,</p>
            <p><strong>Priyanshu</strong><br>Founder, AIM DSA</p>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} AIMDSA Team. All rights reserved.</p>
          <p style="margin: 10px 0 0 0;">Feedback? <a href="mailto:feedback@aimdsa.me">feedback@aimdsa.me</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Sends a welcome email to the user after they are registered in the database.
 * From founder@aimdsa.me. Does not throw; log and ignore errors so registration is not blocked.
 * @param {string} email - User email
 * @param {string} [fullName] - User's name for personalization (e.g. "Hi Priya,")
 */
export const sendWelcomeEmail = async (email, fullName) => {
  if (!email || !resend) return;
  try {
    await resend.emails.send({
      from: "Priyanshu Raj <founder@aimdsa.me>",
      to: [email],
      subject: "Welcome to AIM DSA",
      html: getWelcomeEmailTemplate(fullName),
    });
  } catch (err) {
    console.error("Welcome email failed:", err?.message || err);
  }
};
