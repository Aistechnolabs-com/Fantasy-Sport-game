const { model } = require("mongoose");

module.exports = {

	getByData: async function (model, data) {
		try {
			return await model.find(data);
		} catch (e) {
			console.log("Error in common service getByData", e);
			throw new Error(e.message);
		}
	},

	getFindOneByData: async function (model, data) {
		try {
			return await model.findOneAndUpdate(data);
		} catch (e) {
			console.log("Error in common service getFindOneByData", e);
			throw new Error(e.message);
		}
	},

	updateData: async function (model, condition, data) {
		try {
			console.log(model, condition, data);
			return await model.findByIdAndUpdate(condition, data);
		} catch (e) {
			console.log("Error in common service updateData", e);
			throw new Error(e.message);
		}
	},

	findOneAndUpdateByData: async function (model, condtion, data, option) {
		try {
			return await model.findOneAndUpdate(condtion, data, option);
		} catch (e) {
			console.log("Error in common service findOneAndUpdateByData", e);
			throw new Error(e.message);
		}
	},

	getDatatable: async function (model, query, length = null, start = null, column, sort_mode, populate = null) {
		try {
			return await model.find(query).skip(start).limit(length).select(column).sort({ _id: sort_mode }).populate(populate).lean();
		} catch (e) {
			console.log(" Error in common service getDataTable", e);
			throw new Error(e.message);
		}
	},

	getDatatableCopy: async function (model, query, length = null, start = null, column, sort_mode, populate = null) {
		try {
			return await model.find(query).skip(start).limit(length).select(column).sort(sort_mode).populate(populate).lean();
		} catch (e) {
			console.log(" Error in common service getDataTable", e);
			throw new Error(e.message);
		}
	},

	getOneDatatable: async function (model, query, length, start, column, sort_mode, populate = null) {
		try {
			return await model.findOne(query).skip(start).limit(length).select(column).sort({ _id: sort_mode }).populate(populate).lean();
		} catch (e) {
			console.log(" Error in common service getOneDataTable", e);
			throw new Error(e.message);
		}
	},

	getDataCount: async function (model, data) {
		try {
			return await model.countDocuments(data);
		} catch (e) {
			console.log("Error in common service  getCount", model, e);
			throw new Error(e.message);
		}
	},

	getSingleData: async function (model, data) {
		try {
			return await model.findOne(data);
		} catch (e) {
			console.log("Error in common service getSingleData", e);
			throw new Error(e.message);
		}
	},

	insertData: async function (model, data) {
		try {
			return await model.create(data);
		} catch (e) {
			console.log("Error in common service insertData", model, e);
			throw new Error("Error Occured While Inserting Document.");
		}
	},

	deleteSingleData: async function (model, data) {
		try {
			await model.deleteOne({ _id: data });
		} catch (e) {
			console.log("Error in common Services deleteUser", e);
			throw new Error(e.message);
		}
	},

	updateSingleData: async function (model, condition, data) {
		try {
			return await model.updateOne(condition, data);
		} catch (e) {
			console.log("Error in common service updateSingleData", e);
			throw new Error(e.message);
		}
	},

	getAllData: async function (model, data, column, sort = null) {
		try {
			return await model.find(data).select(column).sort(sort);
		} catch (e) {
			console.log("Error in common service getAllData", e);
			throw new Error(e.message);
		}
	},

	getOneData: async function (model, data, column) {
		try {
			return await model.findOne(data).select(column);
		} catch (e) {
			console.log("Error in common service getOneData", e);
			throw new Error(e.message)
		}
	},
	getPopulateData: async function (model, data, populate, column = {}, sort = {}) {
		try {
			return await model.find(data).populate(populate).select(column).sort(sort);
		} catch (e) {
			console.log("Error", e);
			console.log("Error in common service getPopulateData", e);
			throw new Error(e.message)
		}
	},
	getOnePopulateData: async function (model, data, populate, column = {}) {
		try {
			return await model.findOne(data).populate(populate).select(column);
		} catch (e) {
			console.log("Error in common service getOnePopulateData", e);
			throw new Error(e.message)
		}
	},
	getPopulateByData: async function (model, data, sort = {}, populate = [], start = 0, length = 0, select = []) {
		try {
			return await model.find(data).select(select).sort(sort).populate(populate).skip(start).limit(length);
		} catch (e) {
			console.log("Error in common service getPopulateByData", e);
			throw new Error(e.message)
		}
	},
	getAggregate: async function (model, query) {
		try {
			return await model.aggregate(query)
		} catch (e) {
			console.log("Error in common service getAggregate", e);
			throw new Error(e.message)
		}
	},
}