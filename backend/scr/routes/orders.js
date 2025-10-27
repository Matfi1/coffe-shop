const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { auth, adminOnly } = require('../middlewares/auth');

router.post('/', async (req, res) => {
  const { customer, phone, items } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Empty cart' });

  let total = 0;
  const prismaItems = [];
  for (const it of items) {
    const menu = await prisma.menuItem.findUnique({ where: { id: it.menuItemId }});
    if (!menu) return res.status(400).json({ error: 'Invalid menu item' });
    prismaItems.push({
      menuItemId: menu.id,
      quantity: it.quantity,
      priceCents: menu.priceCents
    });
    total += menu.priceCents * it.quantity;
  }

  const order = await prisma.order.create({
    data: {
      customer,
      phone,
      totalCents: total,
      items: { create: prismaItems }
    },
    include: { items: true }
  });

  // TODO: push to kitchen queue, send notifications, etc.
  res.json(order);
});

router.get('/', auth, adminOnly, async (req, res) => {
  const orders = await prisma.order.findMany({ include: { items: { include: { menuItem: true } }}, orderBy: { createdAt: 'desc' }});
  res.json(orders);
});

module.exports = router;
