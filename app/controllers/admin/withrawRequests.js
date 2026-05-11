const config = require("../../../config/constants.js");
const helper = require('../../../helper/helper.js');

module.exports = (services, model) => {
  const module = {};

  //withdraw request managment page
  module.withdrawRequestManagementView = async (req, res) => {
    try {
      console.log(`Withdraw Request-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/withdraw-management/withdraw-requests.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "transaction-management",
        subalias: "withdraw-requests",
      });
    } catch (error) {
      console.error("Error in Withdraw Request-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  //withdraw request managment table
  module.withdrawRequestTable = async (req, res) => {
    try {
      console.log(`Withdraw request Table API Called`);
  
      const start = parseInt(req.query.start) || 0;
      const length = parseInt(req.query.length) || 10;
      const search = req?.query?.search?.value;
  
      const pipeline = [];
  
      const $match = {
        withdraw_status: "Pending"
      };
  
      // Match pending withdraw requests
      pipeline.push({ "$match": $match });
  
      const $lookup = {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user"
      };
  
      // Lookup user details
      pipeline.push({ "$lookup": $lookup });
  
      // Unwind user details
      pipeline.push({
        "$unwind": {
          path: "$user",
          preserveNullAndEmptyArrays: true
        }
      });
  
      // Apply search filter if provided
      if (search) {
        pipeline.push({
          "$match": {
            "$or": [
              { "user.username": new RegExp(search, "i") },
              { "user.email": new RegExp(search, "i") },
              { "user.contact_no": new RegExp(search, "i") },
            ]
          }
        });
      }
  
      const $project = {
        _id: 1,
        username: "$user.username",
        email: "$user.email",
        contact_no: "$user.contact_no",
        withdraw_status: 1,
        amount: 1,
        createdAt: 1,
        updatedAt: 1
      };
  
      // Project only required fields
      pipeline.push({ "$project": $project });
  
      // Sort by createdAt in descending order
      pipeline.push({
        $sort: {
          createdAt: -1
        }
      });
  
      // Apply pagination
      pipeline.push({ $skip: start });
      pipeline.push({ $limit: length });
  
      // Get total pending request count
      const totalRequestCount = await model.withdraw.countDocuments($match);
  
      // Execute aggregation
      const result = await model.withdraw.aggregate(pipeline);
  
      console.log("Total Pending Requests:", totalRequestCount);
      console.log("Total Filtered Result:", result.length);
  
      return res.status(200).send({
        draw: req.query.draw,
        recordsTotal: totalRequestCount,
        recordsFiltered: totalRequestCount,
        data: result
      });
  
    } catch (error) {
      console.error("Error in Withdraw-Management Request Table API:", error);
      return res.status(500).send({
        draw: req.query.draw,
        recordsTotal: 0,
        recordsFiltered: 0,
        data: []
      });
    }
  };

  //withdraw history managment page
  module.withdrawHistoryManagementView = async (req, res) => {
    try {
      console.log(`Withdraw History-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/withdraw-management/withdraw-history.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "transaction-management",
        subalias: "withdraw-history",
      });
    } catch (error) {
      console.error("Error in Withdraw History-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  //withdraw history managment table
  module.withdrawHistoryTable = async (req, res) => {
    try {
      console.log(`Withdraw History Table Api Called`); //JSON.stringify(req.query,null,2)
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      const search = req?.query?.search?.value;
      let columns;
      if (req.query?.columns) {
        columns = req.query?.columns[req?.query?.order[0]?.column].data;
      }
      let sort_mode = -1;
      if (req.query.order && Array.isArray(req.query.order) && req.query.order.length > 0 && req.query.order[0].dir === "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = {
        "withdraw_status": { $in: ['Approved', 'Rejected'] }
      };

      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $lookup = {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user"
      }

      //lookup
      pipeline.push({ "$lookup": $lookup });

      //unwind
      pipeline.push({
        "$unwind": {
          path: "$user",
          preserveNullAndEmptyArrays: true
        }
      });

      //If search is applied
      if (search) {
        pipeline.push({
          "$match": {
            "$or": [
              { "username": new RegExp(search) },
              { "email": new RegExp(search, "i") },
              { "contact_no": new RegExp(search) },
            ]
          }
        });
      }

      const $project = {
        _id: 1,
        username: "$user.username",
        email: "$user.email",
        contact_no: "$user.contact_no",
        withdraw_status: 1,
        amount : 1,
        createdAt: 1,
        updatedAt: 1
      }

      // project
      pipeline.push({ "$project": $project });

      // sort
      pipeline.push({
        $sort: {
          [columns]: sort_mode,
        }
      })
      //skip
      pipeline.push({ $skip: start })

      //limit
      pipeline.push({ $limit: length })

      //Get total Count
      const totalRequestCount = await model.withdraw.countDocuments(countQuery);

      // console.log("Final pipeline", JSON.stringify(pipeline,null,2));

      //Get Data
      const result = await model.withdraw.aggregate(pipeline);

      console.log("Total Documents", totalRequestCount);
      console.log("Total Filtered Result", result.length);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalRequestCount,
        'recordsFiltered': totalRequestCount,
        'data': result
      });

    } catch (error) {
      console.error("Error in KYC-Management History Table Api :", error);
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  //withdraw action
  module.withdrawAction = async (req, res) => {
    try {
      console.log('Withdraw - Module Withdraw Action API called :', req.params, );
      const { withdraw_id, action } = req.params;
      
      if (!withdraw_id || !['reject', 'approve'].includes(action)) {
        return res.status(400).send({
          status: "error",
          message: "Invalid Request.",
          data: null
        })
      }

      const update = {
        $set: {}
      }
      
      if (action == "reject") {
        update['$set']['withdraw_status'] = "Rejected";
      } else {
        update['$set']['withdraw_status'] = "Approved";
      }

      update['$set']['actionBy'] = req.session.admin._id;

      const updateData = await model.withdraw.findOneAndUpdate({ _id: withdraw_id }, update, { new: true });

      if (!updateData) {
        return res.status(500).send({
          status: "error",
          message: "Could not update withdraw request.",
          data: null
        })
      }

      if (action == "approve") {
        //Create Transaction
        const transactionData = {
          status: "In-Process",
          amount: updateData.amount,
          action: "Withdraw",
          user_id : updateData.user_id,
          transaction_id : updateData._id,
          message : "Withdraw is in process."
        }

        const transactionDoc = await model.transaction.create(transactionData);

        updateData.transaction_id = transactionDoc._id;
        await updateData.save();

        //send notification to user
      }else{
        const updatedUser = await model.user.updateOne({ _id: updateData.user_id}, { $inc: { wallet: +updateData.amount } });
        console.log('updatedUser Withdraw request:',updatedUser, action);
      }

      return res.status(200).send({
        status: "success",
        message: `Withdraw request ${action} successfully.`,
        data: "ok"
      })

    } catch (error) {
      console.log('Withdraw - Module error in Withdraw Action API :', error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong.",
        data: null
      })
    }
  }


  return module
};