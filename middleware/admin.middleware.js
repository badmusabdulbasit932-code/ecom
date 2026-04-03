
const adminAuth =  (req, res, next) => {
   if (!req.session || !req.session.adminId) {
        req.flash("error", "access denied: you need to be logged in to view this page ");
        res.redirect("/admin/login");
    }

    next();
}

module.exports = adminAuth;