const adminModel = require('../models/Admin')
module.exports = {

	getByData: async function (data) {
		try {
			return await adminModel.find(data);
		} catch (e) {
			console.error("Error in adminServices getByData", e);
			throw new Error(e.message)
		}
	},
	getAdminCount: async function (data) {
		try {
			return await adminModel.countDocuments(data);
		} catch (e) {
			console.error("Error in adminServices getUsersCount", e);
			throw new Error(e.message)
		}
	},
	getOneByData: async function (data) {
		try {
			return await adminModel.findOne(data);
		} catch (e) {
			console.error("Error in adminServices getOneByData", e);
			throw new Error(e.message)
		}
	},

	getFindOneByData: async function (data) {
		try {
			return await adminModel.findOneAndUpdate(data);
		} catch (e) {
			console.error("Error in adminServices getFindOneByData", e);
			throw new Error(e.message)
		}
	},
	getAdminData: async function (data) {
		try {
			return await adminModel.find(data);
		} catch (e) {
			console.error("Error in adminServices getUserData", e);
			throw new Error(e.message)
		}
	},

	getSingleAdminData: async function (data) {
		try {
			return await adminModel.findOne(data);
		} catch (e) {
			console.error("Error in adminServices getSingleUserData", e);
			throw new Error(e.message)
		}
	},
	getAdminByAggregate: async function (query) {
		try {
			return await adminModel.aggregate(query)
		} catch (e) {
			console.error("Error in adminServices getUserByAggregate", e);
			throw new Error(e.message)
		}
	},
	insertAdminData: async function (data) {
		try {
			return await adminModel.create(data);
		} catch (e) {
			console.error("Error in adminServices insertUserData", e);
			throw new Error(e.message)
		}
	},

	deleteAdmin: async function (data) {
		try {
			await adminModel.deleteOne({ _id: data });
		} catch (e) {
			console.error("Error in adminServices deleteUser", e);
			throw new Error(e.message)
		}
	},

	updateAdminData: async function (condition, data, options = {}) {
		try {
			console.error(condition, data);
			return await adminModel.findByIdAndUpdate(condition, data, options);
		} catch (e) {
			console.error("Error in adminServices updateUserData", e);
			throw new Error(e.message)
		}
	},

	updateAdminPassword: async function (condition, data) {
		try {
			return await adminModel.updateOne(condition, data);
		} catch (e) {
			console.error("Error in adminServices updateAdminPassword", e);
			throw new Error(e.message)
		}
	},

	deleteAdminData: async function (condition, data) {
		try {
			await adminModel.findByIdAndDelete(condition, data);
		} catch (e) {
			console.error("Error in adminServices deleteUserData", e);
			throw new Error(e.message)
		}
	},


}