function tenantScope(req, res, next) {
  const collegeScopedRoles = ['college_admin', 'placement_officer'];
  const companyScopedRoles = ['company_hr', 'recruiter'];

  if (req.user && collegeScopedRoles.includes(req.user.role)) {
    const colId = req.user.college || req.user.collegeId;
    req.tenantFilter = colId ? { collegeId: colId, college: colId } : {};
  } else if (req.user && companyScopedRoles.includes(req.user.role)) {
    req.tenantFilter = { company: req.user.company };
  } else {
    req.tenantFilter = {};
  }

  next();
}

   module.exports = tenantScope;