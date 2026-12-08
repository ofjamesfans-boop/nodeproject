const path = require('node:path');

function maintenanceMiddleware(req, res, next) {
  if (!maintenanceMiddleware.maintenanceMode) return next();

  res.set('Retry-After', '300');
  return res.status(503).sendFile(
    path.join(__dirname, '..', 'public', 'maintenance.html')
  );
}


maintenanceMiddleware.maintenanceMode = true;

module.exports = maintenanceMiddleware;