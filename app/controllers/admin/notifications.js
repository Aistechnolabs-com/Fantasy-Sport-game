const config = require("../../../config/constants.js");
const { toObjId } = require('../../../helper/helper.js');

module.exports = (services, model) => {
  const module = {};

  //notification managment page
  module.notificationManagementView = async (req, res) => {
    try {
      console.log(`Notification-Management View Table Api Called by ${req.session.admin.name}`);

      return res.render("admin/notification-management/notification-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "notification-management",
        subalias: "",
      });
    } catch (error) {
      console.error("Error in Notification-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  //notification managment tableconst mongoose = require("mongoose");

  module.notificationTable = async (req, res) => {
    try {
        console.log(`Notification Table API Called`);

        const start = parseInt(req.query.start) || 0;
        const length = parseInt(req.query.length) || 10;
        let search = req?.query['search[value]'] || "";
        let order = req?.query['order[0][column]'];
        let columns = order !== undefined ? req?.query[`columns[${order}][data]`] : "createdAt";
        let sort_mode = req.query['order[0][dir]'] === "asc" ? 1 : -1;

        // If no sorting is provided, set default sorting to "createdAt" descending
        if (!order) {
            columns = "createdAt";
            sort_mode = -1;
        }

        const pipeline = [];

        const $match = {};
        let countQuery = {};

        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            $match['$or'] = [{ title: new RegExp(escapedSearch, "i") }];
            countQuery['$or'] = [{ title: new RegExp(escapedSearch, "i") }];
        }

        // Match notifications
        pipeline.push({ "$match": $match });

        // Lookup user details based on receiver.id
        pipeline.push({
            $lookup: {
                from: "users",
                localField: "receiver.id",
                foreignField: "_id",
                as: "userDetails"
            }
        });

        // Use $arrayElemAt to extract user details safely
        pipeline.push({
            $addFields: {
                userInfo: { $arrayElemAt: ["$userDetails", 0] }
            }
        });

        // Project fields including username
        pipeline.push({
            "$project": {
                _id: 1,
                title: 1,
                message: 1,
                createdAt: 1,
                userId: { $ifNull: ["$receiver.id", null] },
                userName: { $ifNull: ["$userInfo.username", "Unknown"] },
                userEmail: { $ifNull: ["$userInfo.email", "Unknown"] }
            }
        });

        // Sorting with default to "createdAt" descending
        pipeline.push({
            $sort: { [columns]: sort_mode }
        });

        // Pagination
        pipeline.push({ $skip: start });
        pipeline.push({ $limit: length });

        // Get total count
        const totalNotification = await model.notification.countDocuments(countQuery);

        // Execute aggregation
        const result = await model.notification.aggregate(pipeline);

        // Debugging Log - Check Results
        return res.status(200).send({
            draw: req.query.draw,
            recordsTotal: totalNotification,
            recordsFiltered: totalNotification,
            data: result
        });

    } catch (error) {
        console.error("Error in Notification-Management Table API:", error);
        req.flash("error", "Something went wrong while loading notifications!");
        return res.status(500).send({
            draw: req.query.draw,
            recordsTotal: 0,
            recordsFiltered: 0,
            data: []
        });
    }
};


  //get single notification
  module.getNotification = async (req, res) => {
    try {
      console.log("get notification API called", req.params);
      const { notificationId, userId } = req.params;
      const notification = await model.notification.findOne({ _id: notificationId, "reciever.id": userId });
      if (!notification) {
        return res.status(404).send({
          status: "error",
          message: "Data not found.",
          data: null
        })
      }

      return res.status(200).send({
        status: "success",
        message: "Data found.",
        data: notification
      })
    } catch (error) {
      console.error("Error in getNotification API", error);
      return res.status(500).send({
        status: "error",
        message: "Something went wrong.",
        data: null
      })
    }
  }

  return module
};