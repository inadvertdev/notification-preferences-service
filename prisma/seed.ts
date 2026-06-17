import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.defaultPreference.deleteMany({});
  await prisma.globalPolicy.deleteMany({});

  await prisma.defaultPreference.createMany({
	data: [
	  { notificationType: 'transactional_email', channel: 'email', isEnabled: true },
	  { notificationType: 'marketing_email', channel: 'email', isEnabled: false },
	  { notificationType: 'marketing_push', channel: 'push', isEnabled: true },
	  { notificationType: 'marketing_sms', channel: 'sms', isEnabled: true },
	],
  });

  await prisma.globalPolicy.create({
	data: {
	  region: 'EU',
	  notificationType: 'marketing_sms',
	  channel: 'sms',
	},
  });

  console.log('🌱 Database seeded successfully!');
}

main()
  .catch((e) => {
	console.error(e);
	process.exit(1);
  })
  .finally(async () => {
	await prisma.$disconnect();
  });
