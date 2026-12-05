import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Demo BMUs for development. Replace with verified records and real registration numbers.
const BMUS = [
  { name: 'Dunga Beach BMU', county: 'Kisumu', location: 'Dunga, Lake Victoria' },
  { name: 'Kendu Bay BMU', county: 'Homa Bay', location: 'Kendu Bay, Lake Victoria' },
  { name: 'Gazi Bay BMU', county: 'Kwale', location: 'Gazi Bay, Indian Ocean' },
  { name: 'Kipini BMU', county: 'Tana River', location: 'Kipini, Indian Ocean' },
  { name: 'Shimoni BMU', county: 'Kwale', location: 'Shimoni, Indian Ocean' },
];

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@ujimabahari.co.ke').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 10) {
    throw new Error('Set SEED_ADMIN_PASSWORD (10+ characters) before seeding.');
  }
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      fullName: 'Ujima Bahari Admin',
      email,
      phoneNumber: '+254700000000',
      passwordHash: await bcrypt.hash(password, 12),
      role: 'ADMIN',
    },
  });
  for (const b of BMUS) {
    await prisma.bmu.upsert({ where: { name_county: { name: b.name, county: b.county } }, update: {}, create: b });
  }
  console.log(`Seeded admin ${email} and ${BMUS.length} BMUs.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
