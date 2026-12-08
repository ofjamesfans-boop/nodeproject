const express = require('express');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const maintenanceMiddleware = require('./middleware/maintenanceMiddleware');
const app = express();

// Task 5: the maintenance switch is in middleware/maintenanceMiddleware.js.
app.use(maintenanceMiddleware);
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));
app.get('/', (req, res) => res.redirect('/index.html'));
app.get('/index.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Classroom role selection; sessions preserve the role across page visits.
const sessions = new Map();
app.get('/select-role/:role', (req, res) => {
  const role = req.params.role;
  if (!['admin', 'doctor', 'patient', 'staff'].includes(role)) {
    return res.status(400).type('text').send('Invalid role');
  }
  const previous = req.headers.cookie?.match(/(?:^|;\s*)portalSession=([a-f0-9-]+)/)?.[1];
  if (previous) sessions.delete(previous);
  const token = randomUUID();
  sessions.set(token, role);
  res.cookie('portalSession', token, { httpOnly: true, sameSite: 'lax' });
  res.redirect('/' + role + '/dashboard.html');
});
app.use((req, res, next) => {
  const token = req.headers.cookie?.match(/(?:^|;\s*)portalSession=([a-f0-9-]+)/)?.[1];
  req.user = { role: sessions.get(token) };
  next();
});

// Task 3: register each group's router.
app.use('/admin', require('./routes/adminRoutes'));

app.use('/doctor', require('./routes/doctorRoutes'));

app.use('/patient', require('./routes/patientRoutes'));

app.use('/staff', require('./routes/staffRoutes'));

app.use((req, res) => res.status(404).type('text').send('404 Not Found'));

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log('Hospital Portal: http://localhost:' + port));
}
module.exports = app;
