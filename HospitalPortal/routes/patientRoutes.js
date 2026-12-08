const express = require('express');
const path = require('node:path');
const roleMiddleware = require('../middleware/roleMiddleware');
const router = express.Router();
router.use(roleMiddleware('patient'));

router.get(['/', '/dashboard'], (req, res) => {
  res.redirect('/patient/dashboard.html');
});
router.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'patient', 'dashboard.html'));
});
router.get('/appointments', (req, res) => {
  res.redirect('/patient/appointments.html');
});
router.get('/appointments.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'patient', 'appointments.html'));
});
router.get('/medical-records', (req, res) => {
  res.redirect('/patient/medical-records.html');
});
router.get('/medical-records.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'patient', 'medical-records.html'));
});
module.exports = router;

