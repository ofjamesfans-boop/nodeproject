const express = require('express');
const path = require('node:path');
const roleMiddleware = require('../middleware/roleMiddleware');
const router = express.Router();
router.use(roleMiddleware('admin'));

router.get(['/', '/dashboard'], (req, res) => {
  res.redirect('/admin/dashboard.html');
});
router.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'dashboard.html'));
});
router.get('/users', (req, res) => {
  res.redirect('/admin/users.html');
});
router.get('/users.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'users.html'));
});
router.get('/reports', (req, res) => {
  res.redirect('/admin/reports.html');
});
router.get('/reports.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'reports.html'));
});
module.exports = router;

