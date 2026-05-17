const express = require('express');
const session = require('express-session');

const app = express();
const PORT = parseInt(process.env.PORT || '8001', 10);

// Hardcoded demo credentials — swap for a real DB when you're ready
const DEMO_USER = { username: 'demo', password: 'burrow' };

app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'burrow-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
}));

function requireAuth(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950 flex items-center justify-center p-4">
  ${body}
</body>
</html>`;
}

// Home — protected
app.get('/', requireAuth, (req, res) => {
  res.send(page('Hi from Burrow', `
    <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
      <div class="text-5xl mb-4">👋</div>
      <h1 class="text-3xl font-bold text-white mb-2">Hi from Burrow!</h1>
      <p class="text-indigo-200 mb-6">Signed in as <span class="font-semibold text-white">${req.session.user}</span></p>
      <a href="/logout" class="inline-block bg-white/20 hover:bg-white/30 text-white font-medium px-6 py-2 rounded-lg transition">Sign out</a>
    </div>
  `));
});

// Login page
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  const error = req.query.error;
  res.send(page('Sign in', `
    <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 max-w-sm w-full shadow-2xl">
      <div class="text-4xl mb-4 text-center">🌀</div>
      <h1 class="text-2xl font-bold text-white text-center mb-6">Sign in to Burrow</h1>
      ${error ? `<p class="text-red-300 text-sm text-center mb-4">Invalid username or password.</p>` : ''}
      <form method="POST" action="/login" class="space-y-4">
        <div>
          <label class="block text-indigo-200 text-sm mb-1">Username</label>
          <input name="username" type="text" autocomplete="username" required
            class="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="demo" />
        </div>
        <div>
          <label class="block text-indigo-200 text-sm mb-1">Password</label>
          <input name="password" type="password" autocomplete="current-password" required
            class="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="••••••" />
        </div>
        <button type="submit"
          class="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-semibold py-2 rounded-lg transition mt-2">
          Sign in
        </button>
      </form>
      <p class="text-white/40 text-xs text-center mt-5">demo / burrow</p>
    </div>
  `));
});

// Login submit
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === DEMO_USER.username && password === DEMO_USER.password) {
    req.session.user = username;
    res.redirect('/');
  } else {
    res.redirect('/login?error=1');
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

app.listen(PORT, '::', () => {
  console.log(`Server running on port ${PORT}`);
});
