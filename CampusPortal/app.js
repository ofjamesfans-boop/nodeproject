const express = require('express');
const path = require('path');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const publicDirectory = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.use(express.urlencoded({
  extended: false,
  limit: '10kb'
}));
app.use(express.static(publicDirectory));

app.get('/', (req, res) => {
  res.redirect('/home');
});

for (const page of ['home', 'about', 'contact']) {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(publicDirectory, `${page}.html`));
  });
}

app.use('/student', studentRoutes);

app.get('/students/:name/:course', (req, res) => {
  res.type('text').send(
    `Welcome ${req.params.name} to the course: ${req.params.course}`
  );
});

app.post('/api/contact', (req, res) => {
  const { name, email, topic, message } = req.body;
  const fieldsAreComplete = [name, email, topic, message].every(
    value => typeof value === 'string' && value.trim()
  );
  const emailIsValid = typeof email === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!fieldsAreComplete || !emailIsValid) {
    return res.status(400).json({
      error: 'Enter your name, a valid email, topic, and message.'
    });
  }

  return res.json({
    message: 'Demo submission complete. Your message was validated, but is not saved or emailed.'
  });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(publicDirectory, '404.html'));
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  return res.status(error.status || 500).json({
    error: error.status === 413
      ? 'Message is too long.'
      : 'Unable to process this request.'
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Campus Common: http://localhost:${port}/home`);
  });
}

module.exports = app;
