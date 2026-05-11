const config = require("../../../config/constants");

module.exports = (services, model) => {

  const module = {};

  module.viewSettings = async (req, res) => {
    try {
      return res.render("admin/settings", {
        auth: req.session,
        success: req.flash("success"),
        error: req.flash('error'),
        alias: "settings",
        subalias: ''
      });

    } catch (error) {
      console.log('error', error);
      req.flash("error", "Something Went Wrong!");
      return res.redirect('/admin')
    }
  }
  

  return module
};