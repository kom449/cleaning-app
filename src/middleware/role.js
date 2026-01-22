module.exports.requireRole = function requireRole(role) {
  return (req, res, next) => {
    const u = req.session?.user;
    if (!u) return res.redirect('/login');
    if (u.role !== role) return res.status(403).send('Forbidden');
    next();
  };
};
