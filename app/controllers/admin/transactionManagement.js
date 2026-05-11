const config = require("../../../config/constants.js");
const helper = require('../../../helper/helper.js');

module.exports = (services, model) => {
  const module = {};

  //transaction history managment page
  module.transactionHistoryManagementView = async (req, res) => {
    try {
      console.log(`Transaction History-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/transaction-management/transaction-history.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "transaction-management",
        subalias: "transaction-history",
      });
    } catch (error) {
      console.error("Error in Transaction History-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  //transaction history managment table
  module.transactionHistoryTable = async (req, res) => {
    try {
      console.log(`Transaction History Table API Called`);
  
      // Pagination
      const start = parseInt(req.query.start) || 0;
      const length = parseInt(req.query.length) || 10;
      const search = req.query?.search?.value || "";
  
      // Extract column to sort by
      let columns = req.query?.columns?.[req?.query?.order?.[0]?.column]?.data || "createdAt";
      let sort_mode = req.query?.order?.[0]?.dir === "asc" ? 1 : -1;
  
    
      const pipeline = [];
  
      const $match = {}; // Filtering conditions (if needed)
  
      // Count query (for total records)
      const countQuery = { ...$match };
  
      // Apply match conditions
      pipeline.push({ "$match": $match });
  
      // Lookup user details
      pipeline.push({
        "$lookup": {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user"
        }
      });
  
      // Unwind user data
      pipeline.push({
        "$unwind": {
          path: "$user",
          preserveNullAndEmptyArrays: true
        }
      });
  
      // If search filter is applied
      if (search) {
        pipeline.push({
          "$match": {
            "$or": [
              { "user.username": new RegExp(search, "i") },
              { "transaction_id": new RegExp(search, "i") },
              { "payment_source": new RegExp(search, "i") },
            ]
          }
        });
      }
  
      // Project required fields
      pipeline.push({
        "$project": {
          _id: 1,
          username: "$user.username",
          status: 1,
          transaction_id: 1,
          payment_source: 1,
          amount: 1,
          action: 1,
          createdAt: 1,
          updatedAt: 1
        }
      });
  
      // Ensure sorting works with nested fields
      if (columns === "username") {
        columns = "user.username"; // Adjusting for lookup fields
      }
  
      // Sort results
      pipeline.push({
        "$sort": {
          [columns]: sort_mode
        }
      });
  
      // Debugging pipeline
      console.log("Final sorting step:", pipeline[pipeline.length - 1]);
  
      // Apply pagination
      pipeline.push({ "$skip": start });
      pipeline.push({ "$limit": length });
  
      // Get total document count
      const totalRequestCount = await model.transaction.countDocuments(countQuery);
  
      // Execute aggregation
      const result = await model.transaction.aggregate(pipeline);
  
      console.log("Total Documents:", totalRequestCount);
      console.log("Total Filtered Results:", result.length);
  
      return res.status(200).send({
        draw: req.query.draw,
        recordsTotal: totalRequestCount,
        recordsFiltered: totalRequestCount,
        data: result
      });
  
    } catch (error) {
      console.error("Error in Transaction-Management History Table API:", error);
      return res.status(500).send({
        draw: req.query.draw,
        recordsTotal: 0,
        recordsFiltered: 0,
        data: []
      });
    }
  };
  

  //transaction view
  module.viewTransaction = async (req, res) => {
    try {
      console.log(`View Transaction Api Called by ${req.session.admin.name}`);
      const { transaction_id } = req.params;
      const transactionData = await model.transaction.findOne({ _id: transaction_id }).populate("user_id");
      if (!transactionData) {
        console.error("Transaction not found");
        req.flash("error", "Transaction not found!!");
        return res.redirect("/admin/transactionHistoryManagement");
      }
      return res.render("admin/transaction-management/transaction.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        transactionData,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "transaction-management",
        subalias: "",
      });
    } catch (error) {
      console.error("Error in view transaction Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/transactionHistoryManagement");
    }
  }


  return module
};