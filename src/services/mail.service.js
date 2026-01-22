const nodemailer = require('nodemailer');

function makeTransport() {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT || 2525);
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    auth: { user, pass }
  });
}

async function sendOwnerEmail({ to, subject, html }) {
  const from = process.env.MAIL_FROM || 'no-reply@demo.local';
  const transport = makeTransport();

  if (!transport) {
    console.log('MAIL not configured. Would send to:', to);
    console.log('Subject:', subject);
    console.log('HTML:', html);
    return;
  }

  try {
    await transport.sendMail({ from, to, subject, html });
  } catch (err) {
    console.log('MAIL send failed (continuing anyway):', err?.message || err);
    console.log('Would have sent to:', to);
    console.log('Subject:', subject);
    // optional: console.log('HTML:', html);
  }
}


module.exports = { sendOwnerEmail };
