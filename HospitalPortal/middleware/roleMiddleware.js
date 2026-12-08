// Task 4: only the assigned role may access this group's pages.
const roles = ['admin', 'doctor', 'patient', 'staff'];
module.exports = function roleMiddleware(allowedRole) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role) || req.user.role !== allowedRole) {
      return res.status(403).type('text').send('Access Denied - 403 Forbidden');
    }
    next();
  };
};
