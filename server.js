require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const { google } = require('googleapis');

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI,
  SESSION_SECRET,
  PORT = 3000,
} = process.env;

const hasGoogleConfig = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_REDIRECT_URI;

function createOAuthClient() {
  return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
}

const app = express();

app.use(express.json());
app.use(
  session({
    secret: SESSION_SECRET || 'dev-only-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', (req, res) => {
  res.json({ googleConfigured: Boolean(hasGoogleConfig) });
});

app.get('/api/me', (req, res) => {
  res.json({ authenticated: Boolean(req.session.tokens) });
});

app.get('/auth/google', (req, res) => {
  if (!hasGoogleConfig) {
    return res.status(500).send('Google OAuth が未設定です。.env を確認してください。');
  }
  const oauth2Client = createOAuthClient();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/calendar.readonly'],
  });
  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error) {
    return res.redirect('/?auth=error');
  }
  try {
    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    req.session.tokens = tokens;
    res.redirect('/?auth=success');
  } catch (err) {
    console.error('OAuth callback failed:', err);
    res.redirect('/?auth=error');
  }
});

app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/events', async (req, res) => {
  if (!req.session.tokens) {
    return res.status(401).json({ error: 'not_authenticated' });
  }
  try {
    const oauth2Client = createOAuthClient();
    oauth2Client.setCredentials(req.session.tokens);

    oauth2Client.on('tokens', (newTokens) => {
      req.session.tokens = { ...req.session.tokens, ...newTokens };
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    const now = new Date();
    const timeMax = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7日先まで

    const result = await calendar.events.list({
      calendarId: 'primary',
      timeMin: now.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 20,
    });

    const events = (result.data.items || [])
      .filter((ev) => ev.start && (ev.start.dateTime || ev.start.date))
      .map((ev) => ({
        id: ev.id,
        summary: ev.summary || '(タイトルなし)',
        start: ev.start.dateTime || ev.start.date,
        allDay: Boolean(ev.start.date && !ev.start.dateTime),
      }));

    res.json({ events });
  } catch (err) {
    console.error('Failed to fetch events:', err);
    res.status(500).json({ error: 'fetch_failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Sleep Time Advisor running at http://localhost:${PORT}`);
  if (!hasGoogleConfig) {
    console.log('Google連携: .env にクライアント情報を設定すると有効になります（README参照）。');
  }
});
