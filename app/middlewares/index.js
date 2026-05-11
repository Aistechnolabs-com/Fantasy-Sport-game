module.exports = (model) => {
	var module = {};

	module.admin = require('./admin')(model);
	module.frontuser = require('./frontuser')(model);
  module.validators = require('./validators')(model);
  
	return module 
}