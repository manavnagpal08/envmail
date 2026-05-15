const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/send-email', async (req, res) => {
  const { adminEmail, appPassword, to, subject, text, html } = req.body;

  if (!adminEmail || !appPassword || !to) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Create transporter using the credentials provided by the Flutter app
  // This makes the server "stateless" - it just uses what the app sends
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: adminEmail,
      pass: appPassword,
    },
  });

  const mailOptions = {
    from: `Envirotech ERP <${adminEmail}>`,
    to: Array.isArray(to) ? to.join(',') : to,
    subject: subject,
    text: text,
    html: html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
    res.status(200).json({ message: 'Email sent successfully', response: info.response });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mail Proxy Server running on port ${PORT}`);
});
