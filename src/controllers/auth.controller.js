const bcrypt = require('bcrypt');
const prisma = require('../prisma');

exports.getLogin = async (req, res) => {
  if (req.session?.user) return res.redirect('/');
  res.render('login', { error: null });
};

exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email: String(email || '').toLowerCase().trim() } });
  if (!user) return res.status(401).render('login', { error: 'Forkert login.' });

  const ok = await bcrypt.compare(String(password || ''), user.passwordHash);
  if (!ok) return res.status(401).render('login', { error: 'Forkert login.' });

  req.session.user = { id: user.id, email: user.email, role: user.role };
  res.redirect('/');
};

exports.postLogout = async (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
};
