# Hospital Portal - Tasks 1-6

## Run
From the HospitalPortal folder:

```powershell
npm.cmd install
npm.cmd start
```

Open http://localhost:3000/index.html and select a role. Restart the server after code changes. All content pages use .html URLs.

## Task 4: Role selection
Select a role on the homepage. A server session remembers it across page visits. No URL code is required. Only assigned pages are allowed; other roles receive 403 Access Denied. Return home to change roles. This is classroom role simulation, not production authentication. Restarting the server resets sessions.

## Task 5: Maintenance
Open middleware/maintenanceMiddleware.js and edit this line:

```js
maintenanceMiddleware.maintenanceMode = false;
```

Set true to turn maintenance ON (HTTP 503 with maintenance.html). Set false to turn it OFF (normal role checks resume). Save the file, stop the server with Ctrl+C, then run npm.cmd start again after changing the value. No environment variable is needed. The maintenance middleware runs before all routes.

## Task 6: Browser demonstrations and screenshots
1. Select Doctor on the homepage: Doctor Dashboard appears (200).
2. Select Patient on the homepage: Patient Dashboard appears (200).
3. From Patient Dashboard, click Try Administrator Dashboard: Access Denied (403). The Doctor Patients link also returns 403.
4. Select Doctor on the homepage and click Try Patient Medical Records: Access Denied (403).
5. Enable maintenance using the commands above and reload any page: maintenance page appears (503).
6. Disable maintenance and restart. Select Doctor on the homepage again: normal authorized access resumes (200).
7. Open http://localhost:3000/invalid.html: 404 Not Found.

Capture these browser results for your submission. Automated tests do not create screenshots.

Run npm.cmd test to check all seven scenarios, all 12 authorized pages, cross-role restrictions, and direct-file protection.

## Tasks 1-3
The project uses Express, four express.Router() modules, and res.sendFile() for every required HTML page. Routers are registered under /admin, /doctor, /patient, and /staff. Pages retain plain text styling without sample-data tables.
