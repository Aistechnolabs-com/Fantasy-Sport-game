const config = require("../../../config/constants.js");
const helper = require('../../../helper/helper.js');
const mongoose = require("mongoose");
module.exports = (services, model) => {
  const module = {};

  //wallet managment page
  module.walletManagementView = async (req, res) => {
    try {
      console.log(`Wallet Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/wallet-management/wallet-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "wallet-management",
        // subalias: "deposit-history",
      });
    } catch (error) {
      console.error("Error in Wallet Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }
  //withdraw request managment table
  module.WalletManagementTable = async (req, res) => {
    try {
      console.log(`Wallet Management Table API Called`);

      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];

      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];
      const countQuery = {
        isDeleted: false,
        status: "active"
      }
      const $match = {
        isDeleted: false,
        status: "active"
      }

      if (search) {
        // Escape special characters in the search string
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        $match['$or'] = [
          { username: new RegExp(escapedSearch, "i") },
          { wallet: new RegExp(escapedSearch, "i") }
        ];

        countQuery['$or'] = [
          { username: new RegExp(escapedSearch, "i") },
          { "role.name": new RegExp(escapedSearch, "i") }
        ];
      }

      //match
      pipeline.push({ "$match": $match });
      let $project = {
        _id: 1,
        username: 1,
        email: 1,
        wallet: 1
      }

      //project
      pipeline.push({ "$project": $project });

      //sort
      pipeline.push({
        $sort: {
          [columns]: sort_mode,
        }
      })

      //skip
      pipeline.push({ $skip: start })

      //limit
      pipeline.push({ $limit: length })
      const totalUserCount = await model.user.countDocuments(countQuery);
      const result = await model.user.aggregate(pipeline);
      console.log("Total User", totalUserCount);
      console.log("Total Result", result.length);
      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalUserCount,
        'recordsFiltered': totalUserCount,
        'data': result
      });
    } catch (error) {
      console.log("Error in Wallet Management Table Api :", error);
      req.flash("error", "Something went wrong while loading wallet table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }
  
  module.WalletDetailsView = async (req, res) => {

    try {
      console.log(`Wallet Details API Called`, req.params);

      let { id } = req.params;

      let query = {
        _id: id,
        status: "active",
        isDeleted: false
      }

      const result = await model.user.findOne(query);
      return res.render("admin/wallet-management/walletDetailsPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        data : result,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "wallet-management",
        // subalias: "deposit-history",
      });
    } catch (error) {
      console.error("Error in Wallet Management View Table Api", error);
      req.flash("error", "Something went wrong while loading wallet details!!");
      return res.redirect("/admin/dashboard");
    }
  }
  module.UserTransactionDetails = async (req, res) => {
    try {
        console.log(`Transaction Details Table API Called`, req.params.id);

        const start = parseInt(req.query.start) || 0;
        const length = parseInt(req.query.length) || 10;
        let search = req?.query['search[value]'] || "";
        let order = req?.query['order[0][column]'];
        let columns = req?.query[`columns[${order}][data]`];

        let sort_mode = req.query['order[0][dir]'] === "asc" ? 1 : -1;

        // Convert user_id to ObjectId
        const userId = new mongoose.Types.ObjectId(req.params.id);

        const pipeline = [];
        const countQuery = { user_id: userId };
        const $match = { user_id: userId };

        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            $match['$or'] = [
                { transaction_id: new RegExp(escapedSearch, "i") },
                { amount: new RegExp(escapedSearch, "i") },
                { action: new RegExp(escapedSearch, "i") },
                { payment_category: new RegExp(escapedSearch, "i") },
            ];

            countQuery['$or'] = [
                { transaction_id: new RegExp(escapedSearch, "i") },
                { amount: new RegExp(escapedSearch, "i") },
                { action: new RegExp(escapedSearch, "i") },
                { payment_category: new RegExp(escapedSearch, "i") },
            ];
        }

        // Match stage
        pipeline.push({ "$match": $match });

        // Project required fields
        pipeline.push({
            "$project": {
                _id: 1,
                status: 1,
                transaction_id: 1,
                amount: 1,
                action: 1,
                createdAt:1,
                // message: 1,
            }
        });

        // Sorting
        pipeline.push({ $sort: { [columns]: sort_mode } });

        // Pagination
        pipeline.push({ $skip: start });
        pipeline.push({ $limit: length });

        // Fetch count & transactions
        const totalTransactionCount = await model.transaction.countDocuments(countQuery);
        const result = await model.transaction.aggregate(pipeline);

        console.log("Total Transaction Count", totalTransactionCount);
        console.log("Total Result", result);

        return res.send({
            'draw': req.query.draw,
            'recordsTotal': totalTransactionCount,
            'recordsFiltered': totalTransactionCount,
            'data': result
        });
    } catch (error) {
        console.log("Error in Transaction Details Table Api :", error);
        req.flash("error", "Something went wrong while loading Transaction Details Table!!");
        return res.status(500).send({
            'draw': req.query.draw,
            'recordsTotal': 0,
            'recordsFiltered': 0,
            'data': []
        });
    }
};
  return module
};