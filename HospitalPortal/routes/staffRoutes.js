const express = require('express');
const path = require('node:path');
const roleMiddleware = require('../middleware/roleMiddleware');
const router = express.Router();
router.use(roleMiddleware('staff'));

router.get(['/', '/dashboard'], (req, res) => {
  res.redirect('/staff/dashboard.html');
});
router.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'staff', 'dashboard.html'));
});
router.get('/schedules', (req, res) => {
  res.redirect('/staff/schedules.html');
});
router.get('/schedules.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'staff', 'schedules.html'));
});
router.get('/services', (req, res) => {
  res.redirect('/staff/services.html');
});
router.get('/services.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'staff', 'services.html'));
});
module.exports = router;

