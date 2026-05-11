module.exports = function (io, services, model) {
  const module = {};
  
  module.admin = require('./admin/index.js')(services, model);
  module.user = require('./user/index.js')(io, services, model);

  return module;
}