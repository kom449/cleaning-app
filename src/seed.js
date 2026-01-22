require('dotenv').config();
const bcrypt = require('bcrypt');
const prisma = require('./prisma');

async function main() {
  // Create demo company + station
  const company = await prisma.company.upsert({
    where: { id: 1 },
    update: {},
    create: { name: 'Demo Company' }
  });

  const station = await prisma.station.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Demo Station',
      ownerEmail: 'owner@demo.local',
      companyId: company.id
    }
  });

  // Admin
  const adminEmail = 'admin@demo.local';
  const workerEmail = 'worker@demo.local';

  const adminHash = await bcrypt.hash('Admin123!', 12);
  const workerHash = await bcrypt.hash('Worker123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, passwordHash: adminHash, role: 'ADMIN' }
  });

  const worker = await prisma.user.upsert({
    where: { email: workerEmail },
    update: {},
    create: { email: workerEmail, passwordHash: workerHash, role: 'WORKER' }
  });

  // Assign worker to station
  await prisma.userStation.upsert({
    where: { userId_stationId: { userId: worker.id, stationId: station.id } },
    update: {},
    create: { userId: worker.id, stationId: station.id }
  });

  console.log('Seed done.');
  console.log('Admin:', adminEmail, 'Admin123!');
  console.log('Worker:', workerEmail, 'Worker123!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
