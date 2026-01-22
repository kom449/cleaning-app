const path = require('path');
const multer = require('multer');
const prisma = require('../prisma');
const { newToken, tokenExpiryDate } = require('../services/token.service');
const { sendOwnerEmail } = require('../services/mail.service');

function isAdmin(req) {
  return req.session?.user?.role === 'ADMIN';
}

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), 'uploads')),
  filename: (req, file, cb) => {
    const safe = String(file.originalname || 'image').replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  }
});
const upload = multer({ storage });

exports.redirectAfterLogin = async (req, res) => {
  // Krav: efter login direkte til formular
  return res.redirect('/cleanings/new');
};

exports.getNewCleaning = async (req, res) => {
  const userId = req.session.user.id;

  // Worker kan kun vælge stationer de er assigned til
  const stations = isAdmin(req)
    ? await prisma.station.findMany({ orderBy: { id: 'desc' } })
    : await prisma.station.findMany({
        where: { users: { some: { userId } } },
        orderBy: { id: 'desc' }
      });

  res.render('worker_new_cleaning', {
    user: req.session.user,
    stations,
    error: null,
    success: null,
    createdRecord: null
  });
};

exports.postCreateCleaning = async (req, res) => {
  const userId = req.session.user.id;
  const { stationId, timestamp } = req.body;

  const station = await prisma.station.findUnique({ where: { id: Number(stationId) } });
  if (!station) {
    return res.status(400).render('worker_new_cleaning', {
      user: req.session.user,
      stations: [],
      error: 'Station ikke fundet',
      success: null,
      createdRecord: null
    });
  }

  // Worker: check assignment
  if (!isAdmin(req)) {
    const assigned = await prisma.userStation.findUnique({
      where: { userId_stationId: { userId, stationId: station.id } }
    });
    if (!assigned) return res.status(403).send('Forbidden (not assigned to station)');
  }

  const record = await prisma.record.create({
    data: {
      type: 'CLEANING',
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      stationId: station.id,
      userId
    }
  });

  // Token
  const token = newToken();
  const expiresAt = tokenExpiryDate();

  await prisma.accessToken.create({
    data: {
      token,
      recordId: record.id,
      expiresAt
    }
  });

  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const link = `${baseUrl}/view/${token}`;
  const linkHtml = `<a href="${link}" target="_blank" rel="noopener noreferrer">${link}</a>`;

  // Email to station owner (må gerne fejle uden at stoppe flow)
  await sendOwnerEmail({
    to: station.ownerEmail,
    subject: `Ny rengøringsdokumentation - ${station.name}`,
    html: `
      <p>Der er oprettet en ny rengøringsregistrering.</p>
      <p><strong>Station:</strong> ${station.name}</p>
      <p><strong>Link (engangs):</strong> <a href="${link}">${link}</a></p>
      <p>Link udløber: ${expiresAt.toISOString()}</p>
    `
  });

  // Reload stations list
  const stations = isAdmin(req)
    ? await prisma.station.findMany({ orderBy: { id: 'desc' } })
    : await prisma.station.findMany({
        where: { users: { some: { userId } } },
        orderBy: { id: 'desc' }
      });

  res.render('worker_new_cleaning', {
    user: req.session.user,
    stations,
    error: null,
    success: `Oprettet! Engangslink: ${linkHtml} (Mail forsøgt sendt til ${station.ownerEmail}. Hvis mail ikke virker, brug linket her.)`,
    createdRecord: record
  });
};

// Upload images to a record
exports.uploadImages = [
  upload.array('images', 20),
  async (req, res) => {
    const userId = req.session.user.id;
    const recordId = Number(req.params.id);

    const record = await prisma.record.findUnique({
      where: { id: recordId },
      include: { station: true }
    });

    if (!record) return res.status(404).send('Record not found');

    // Worker: must own record (admin can upload anywhere)
    if (!isAdmin(req) && record.userId !== userId) return res.status(403).send('Forbidden');

    const files = req.files || [];
    if (!files.length) return res.status(400).send('No files uploaded');

    await prisma.image.createMany({
      data: files.map(f => ({
        recordId: recordId,
        filePath: `/uploads/${path.basename(f.path)}`
      }))
    });

    res.redirect('/history');
  }
];

exports.getHistory = async (req, res) => {
  const userId = req.session.user.id;

  const records = await prisma.record.findMany({
    where: req.session.user.role === 'ADMIN' ? {} : { userId },
    include: {
      station: true,
      images: true,
      token: true
    },
    orderBy: { id: 'desc' },
    take: 50
  });

  res.render('worker_history', { user: req.session.user, records });
};
