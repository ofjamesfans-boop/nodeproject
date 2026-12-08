const express = require('express');
const path = require('node:path');
const roleMiddleware = require('../middleware/roleMiddleware');
const router = express.Router();
router.use(roleMiddleware('doctor'));

router.get(['/', '/dashboard'], (req, res) => {
  res.redirect('/doctor/dashboard.html');
});
router.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'doctor', 'dashboard.html'));
});
router.get('/appointments', (req, res) => {
  res.redirect('/doctor/appointments.html');
});
router.get('/appointments.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'doctor', 'appointments.html'));
});
router.get('/patients', (req, res) => {
  res.redirect('/doctor/patients.html');
});
router.get('/patients.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'doctor', 'patients.html'));
});
module.exports = router;

