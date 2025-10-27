const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
require('dotenv').config();

async function main() {
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
  // очистить
  await prisma.refreshToken.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = 'admin123'; // поменяйте в проде
  const adminHash = await bcrypt.hash(adminPassword, saltRounds);
  await prisma.user.create({
    data: { email: 'admin@coffee.local', passwordHash: adminHash, name: 'Admin', role: 'admin' }
  });
  console.log('Created admin@coffee.local / password:', adminPassword);

  const items = [
    { name: 'Espresso', description: 'Strong and short', priceCents: 200, category: 'Coffee' },
    { name: 'Latte', description: 'Milk + espresso', priceCents: 350, category: 'Coffee' },
    { name: 'Cappuccino', description: 'Foamy delight', priceCents: 330, category: 'Coffee' },
    { name: 'Blueberry Muffin', description: 'Fresh baked', priceCents: 250, category: 'Bakery' }
  ];
  for (const it of items) await prisma.menuItem.create({ data: it });
  console.log('Seeded menu');
}

main().catch(e => { console.error(e); process.exit(1); });
