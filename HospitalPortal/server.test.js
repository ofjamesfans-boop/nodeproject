const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('./server');
const maintenanceMiddleware = require('./middleware/maintenanceMiddleware');

test('Task 6 required scenarios', async (t) => {
  maintenanceMiddleware.maintenanceMode = false;
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  let cookie = '';
  async function select(role) {
    const response = await fetch(base + '/select-role/' + role, { redirect: 'manual' });
    assert.equal(response.status, 302);
    cookie = response.headers.get('set-cookie').split(';')[0];
  }
  async function check(url, status, text) {
    const response = await fetch(base + url, { headers: { Cookie: cookie } });
    assert.equal(response.status, status, url);
    assert.ok((await response.text()).includes(text), url);
  }
  try {
    await t.test('Doctor Dashboard appears', async () => {
      await select('doctor');
      await check('/doctor/dashboard.html', 200, 'Doctor Dashboard');
    });
    await t.test('Patient Dashboard appears', async () => {
      await select('patient');
      await check('/patient/dashboard.html', 200, 'Patient Dashboard');
    });
    await t.test('Patient accessing Administrator page: 403 Access Denied', async () => {
      await check('/admin/dashboard.html', 403, 'Access Denied');
      await check('/admin/dashboard.html?role=admin', 403, 'Access Denied');
      await check('/doctor/patients.html', 403, 'Access Denied');
    });
    await t.test('Doctor accessing restricted Patient page: 403 Access Denied', async () => {
      await select('doctor');
      await check('/patient/medical-records.html', 403, 'Access Denied');
    });
    await t.test('Enable maintenance: 503 maintenance page appears', async () => {
      maintenanceMiddleware.maintenanceMode = true;
      await check('/doctor/dashboard.html', 503, 'Down for Maintenance');
      await check('/index.html', 503, 'The system is temporarily unavailable due to maintenance. Please try again later.');
    });
    await t.test('Disable maintenance: authorized access resumes', async () => {
      maintenanceMiddleware.maintenanceMode = false;
      await check('/doctor/dashboard.html', 200, 'Doctor Dashboard');
      await check('/patient/medical-records.html', 403, 'Access Denied');
    });
    await t.test('Invalid URL: 404 Not Found', async () => {
      await check('/invalid.html', 404, '404 Not Found');
      await check('/doctor/invalid.html', 404, '404 Not Found');
    });
    await t.test('All pages, all cross-role restrictions, and direct-file protection', async () => {
      const groups = {admin:['dashboard','users','reports'],doctor:['dashboard','appointments','patients'],patient:['dashboard','appointments','medical-records'],staff:['dashboard','schedules','services']};
      for (const role of Object.keys(groups)) {
        await select(role);
        for (const [group, pages] of Object.entries(groups)) {
          for (const page of pages) await check('/' + group + '/' + page + '.html', role === group ? 200 : 403, role === group ? '<h1>' : 'Access Denied');
        }
      }
      await check('/public/admin/dashboard.html', 404, '404 Not Found');
      cookie = '';
      await check('/admin/dashboard.html', 403, 'Access Denied');
    });
  } finally {
    maintenanceMiddleware.maintenanceMode = false;
    await new Promise(resolve => server.close(resolve));
  }
});
