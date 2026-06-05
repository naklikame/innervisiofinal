import { Resend } from 'resend';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { name, email, subject, message } = JSON.parse(event.body || '{}');

  if (!name || !email || !subject || !message) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'All fields are required' }),
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'RESEND_API_KEY is not configured' }),
    };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: 'InnerVisio Web <onboarding@resend.dev>',
    to: ['innervisio@gmail.com'],
    subject: `Nová poptávka z webu: ${subject}`,
    replyTo: email,
    text: `Jméno: ${name}\nEmail: ${email}\n\nZpráva:\n${message}`,
  });

  if (error) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: error.message }),
    };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ success: true, data }),
  };
};
