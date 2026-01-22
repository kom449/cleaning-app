const bcrypt = require('bcrypt');
const prisma = require('../prisma');

exports.getDashboard = async (req, res) => {
  const [usersCount, stationsCount, recordsCount] = await Promise.all([
    prisma.user.count(),
    prisma.station.count(),
    prisma.record.count()
  ]);

  res.render('admin_dashboard', { user: req.session.user, usersCount, stationsCount, recordsCount });
};

exports.getUsers = async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { id: 'desc' } });
  res.render('admin_users', { user: req.session.user, users, error: null });
};

exports.postCreateUser = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const passwordHash = await bcrypt.hash(String(password || ''), 12);
    await prisma.user.create({
      data: {
        email: String(email || '').toLowerCase().trim(),
        passwordHash,
        role: role === 'ADMIN' ? 'ADMIN' : 'WORKER'
      }
    });
    res.redirect('/admin/users');
  } catch (e) {
    const users = await prisma.user.findMany({ orderBy: { id: 'desc' } });
    res.status(400).render('admin_users', { user: req.session.user, users, error: 'Kunne ikke oprette bruger (måske email findes allerede).' });
  }
};

exports.postDeleteUser = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.session.user.id) return res.status(400).send('Kan ikke slette dig selv');

  await prisma.user.delete({ where: { id } });
  res.redirect('/admin/users');
};

exports.getStations = async (req, res) => {
  const stations = await prisma.station.findMany({ include: { company: true }, orderBy: { id: 'desc' } });
  const companies = await prisma.company.findMany({ orderBy: { id: 'desc' } });
  const users = await prisma.user.findMany({ where: { role: 'WORKER' }, orderBy: { id: 'desc' } });

  res.render('admin_stations', { user: req.session.user, stations, companies, users, error: null });
};

exports.postCreateStation = async (req, res) => {
  const { companyName, stationName, ownerEmail } = req.body;

  if (!companyName || !stationName || !ownerEmail) return res.status(400).send('Missing fields');

  // Create company if not exists (simple)
  let company = await prisma.company.findFirst({ where: { name: String(companyName).trim() } });
  if (!company) {
    company = await prisma.company.create({ data: { name: String(companyName).trim() } });
  }

  await prisma.station.create({
    data: {
      name: String(stationName).trim(),
      ownerEmail: String(ownerEmail).trim(),
      companyId: company.id
    }
  });

  res.redirect('/admin/stations');
};

exports.postAssignUserToStation = async (req, res) => {
  const { userId, stationId } = req.body;

  try {
    await prisma.userStation.create({
      data: { userId: Number(userId), stationId: Number(stationId) }
    });
  } catch (e) {
    // ignore duplicates for speed
  }

  res.redirect('/admin/stations');
};
