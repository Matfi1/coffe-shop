const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const { auth, adminOnly } = require('../middlewares/auth');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`)
});
const upload = multer({ storage });

router.get('/', async (req, res) => {
  const items = await prisma.menuItem.findMany({ where: { available: true }, orderBy: { createdAt: 'desc' }});
  res.json(items);
});

router.get('/all', auth, adminOnly, async (req, res) => {
  const items = await prisma.menuItem.findMany({ orderBy: { createdAt: 'desc' }});
  res.json(items);
});

router.post('/', auth, adminOnly, upload.single('image'), async (req, res) => {
  const { name, description, priceCents, category, available } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;
  const item = await prisma.menuItem.create({
    data: {
      name, description, priceCents: parseInt(priceCents,10), category, available: available === 'true', image
    }
  });
  res.json(item);
});

router.put('/:id', auth, adminOnly, upload.single('image'), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, description, priceCents, category, available } = req.body;
  const data = {
    name, description, priceCents: parseInt(priceCents,10), category, available: available === 'true'
  };
  if (req.file) data.image = `/uploads/${req.file.filename}`;
  const item = await prisma.menuItem.update({ where: { id }, data });
  res.json(item);
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await prisma.menuItem.delete({ where: { id }});
  res.json({ ok: true });
});

module.exports = router;
