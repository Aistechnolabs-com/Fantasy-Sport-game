module.exports = (model) => {

	const module = {};

	module.loginCheck = async function (req, res, next) {
		console.log('loginCheck', req.session.admin ? true : false);
		if (req.session.admin) {
			return res.redirect('/admin/dashboard');
		} else {
			next();
		}
	}

	module.authenticate = async function (req, res, next) {
		console.log('authenticate', req.session.admin ? true : false);
		if (req.session.admin) {
			next();
		} else {
			req.flash('error', 'Session Expired!!');
			return res.redirect('/admin');
		}
	}

	module.authorizedAccess = async function (req, res, next) {
		if (req.session.admin.isMainAdmin) {
			req.permissions = 'all';
			next();
		} else {
			if (req.session.admin?.role?.active && req.session.admin?.role?.permissions) {
				const permissions = Object.keys(req.session.admin.role.permissions);
				console.log("Roles of the agent", permissions);
				console.log("Required role", this);
				if (permissions.includes(this[0])) {
					req.permissions = req.session.admin.role.permissions[`${this[0]}`];
					next();
				} else {
					return res.status(401).json({
						status: "fail",
						message: "Unauthorized access."
					});
				}
			} else {
				return res.status(401).json({
					status: "fail",
					message: "Unauthorized access."
				});
			}
		}
	}

	module.authorizedPermission = async function (req, res, next) {
		if (req?.permissions == 'all') {
			next();
		} else {
			if (req?.permissions?.status == 'enabled' && req?.permissions?.actions) {
				const permissionsArr = Object.keys(req.permissions.actions);
				console.log("Permissions of the agent", permissionsArr);
				console.log("Required permissions", this);
				if (this.filter(permission => permissionsArr.includes(permission)).length) {
					next();
				} else {
					return res.status(401).json({
						status: "fail",
						message: "Unauthorized access."
					});
				}
			} else {
				return res.status(401).json({
					status: "fail",
					message: "Unauthorized access."
				});
			}
		}
	}

	return module

}