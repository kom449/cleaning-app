const prisma = require('../prisma');

exports.getTokenView = async (req, res) => {
  const token = String(req.params.token || '').trim();

  const t = await prisma.accessToken.findUnique({
    where: { token },
    include: {
      record: {
        include: {
          station: true,
          user: true,
          images: true
        }
      }
    }
  });

  if (!t) return res.status(404).send('Ugyldigt link');

  const now = new Date();

  if (t.usedAt) return res.status(410).send('Linket er allerede brugt');
  if (t.expiresAt < now) return res.status(410).send('Linket er udløbet');

  // Mark used (one-time)
  await prisma.accessToken.update({
    where: { token },
    data: { usedAt: now }
  });

  res.render('public_view_token', { token: t });
};
