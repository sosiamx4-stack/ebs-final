const nodemailer = require("nodemailer");

// Create transporter with timeouts
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 5000, // 5 seconds
    socketTimeout: 10000, // 10 seconds
  });
};

// Send contact form email to admin
const sendContactFormEmail = async ({ name, email, organization, message }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: process.env.ADMIN_EMAIL,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${
            organization
              ? `<p><strong>Organization:</strong> ${organization}</p>`
              : ""
          }
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap;">${message}</p>
          <p>Submitted on: ${new Date().toLocaleString()}</p>
        </div>
      `,
      text: `
        New Contact Form Submission
        Name: ${name}
        Email: ${email}
        ${organization ? `Organization: ${organization}` : ""}
        Message:
        ${message}
        Submitted on: ${new Date().toLocaleString()}
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Contact form email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending contact form email:", error);
    throw error;
  }
};

// Send auto-reply to user
const sendAutoReplyEmail = async ({ name, email }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: "Thank you for contacting Ethiopian EBIMS Society",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Thank You for Your Message</h2>
          <p>Dear ${name},</p>
          <p>We have received your message and will get back to you as soon as possible.</p>
          <p>Best regards,<br>Ethiopian EBIMS Society Team</p>
        </div>
      `,
      text: `
        Dear ${name},
        We have received your message and will get back to you as soon as possible.
        Best regards,
        Ethiopian EBIMS Society Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Auto-reply email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending auto-reply email:", error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendContactFormEmail,
  sendAutoReplyEmail,
};
