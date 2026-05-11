const config = require("../../../config/constants.js");
const { toObjId } = require('../../../helper/helper.js');

module.exports = (services, model) => {
  const module = {};

  //referral managment page
  module.referralManagementView = async (req, res) => {
    try {
      console.log(`Referral-Management View Table Api Called by ${req.session.admin.name}`);
      const { referral_bonus = 0, joinee_bonus = 0, description = '' } = await model.setting.findOne();

      return res.render("admin/referral-management/referral-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        referral_bonus,
        joinee_bonus,
        description,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "referral-management",
        subalias: "",
      });
    } catch (error) {
      console.error("Error in Referral-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.referralTable = async (req, res) => {
    try {
      console.log(`Referral Table API Called`);
      const start = parseInt(req.query.start) || 0;
      const length = parseInt(req.query.length) || 10;
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];
      let sort_mode = req.query['order[0][dir]'] === "asc" ? 1 : -1;
      const pipeline = [];
      const $match = {}
      if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        $match['$or'] = [
          { "username": { $regex: `.*${escapedSearch}.*`, $options: "i" } },
          { "email": { $regex: `.*${escapedSearch}.*`, $options: "i" } },
          { "code": { $regex: `.*${escapedSearch}.*`, $options: "i" } }
        ]
      }
      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $project = {
        _id: 1,
        username: 1,
        email: 1,
        userId: 1,
        code: 1,
        total_earnings: 1,
        referral_count: 1
      }

      // project
      pipeline.push({ "$project": $project });
      pipeline.push({
        $sort: {
          [columns]: sort_mode,
        }
      })
      // sort

      //skip
      pipeline.push({ $skip: start })
      //limit
      pipeline.push({ $limit: length })
      // Get total count
      const totalContestCount = await model.referCode.countDocuments(countQuery);

      // Get Data
      const result = await model.referCode.aggregate(pipeline);

      console.log("Total Available Referrals", totalContestCount);
      console.log("Total Result", result.length);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestCount,
        'recordsFiltered': totalContestCount,
        'data': result
      });

    } catch (error) {
      console.error("Error in Referral Table API:", error);
      req.flash("error", "Something went wrong while loading referral table!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  };



  module.saveReferralBonusData = async (req, res) => {
    try {
      console.log('Referral - Module saveReferralBonusData API called :', req.body);
      await model.setting.updateOne({}, {
        $set: {
          "referral_bonus": req.body.referral_bonus,
          "joinee_bonus": req.body.joinee_bonus,
          "description": req.body.description
        }
      }, { upsert: true })

      global.setting = await model.setting.findOne({});
      return res.status(200).send({
        status: "success",
        message: "Updated bonus details.",
        data: {
          "referral_bonus": req.body.referral_bonus,
          "joinee_bonus": req.body.joinee_bonus,
          "description": req.body.description
        }
      })

    } catch (error) {
      console.error('Referral - Module error in saveReferralBonusData API :', error)
      return res.status(500).send({
        status: "fail",
        message: "something went wrong.",
        data: null
      })
    }
  }

  //referral managment user details view
  module.userReferralDatailsView = async (req, res) => {
    try {
      console.log("Referral Details View API called", req.params);
      const { referralId } = req.params;

      const referral = await model.referCode.findOne({ _id: referralId }).select({ earnings: 0 }).populate('userId');
      if (!referral) {
        req.flash('error', 'Referral details not found.')
        return res.redirect("/admin/contestManagement");
      }
      return res.render("admin/referral-management/referralDetails.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        referral: referral,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "referral-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error while loading contestDatailsView page", error);
      req.flash('error', 'Something went wrong.')
      return res.redirect("/admin/referralManagement");
    }
  }

  //referral managment user details table
  module.userReferralDatailsTable = async (req, res) => {
    try {
      console.log(`User Referral details Table Api Called`, req.params); //JSON.stringify(req.query,null,2)
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req.query.search.value;
      // const columns = req.query.columns[req.query.order[0].column].data;
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];
      // let sort_mode = -1;
      // if (req.query.order[0]["dir"] == "asc") {
      //   sort_mode = 1;
      // }
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = { _id: toObjId(req.params.referralId) }

      // if (search) {
      //   $match[`team_name`] = new RegExp(search, "i");
      // }


      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      //unwind
      pipeline.push({
        "$unwind": {
          path: "$earnings",
          preserveNullAndEmptyArrays: false
        }
      });

      const $lookup = {
        from: "users",
        localField: "earnings.userId",
        foreignField: "_id",
        as: "user"
      }

      //lookup
      pipeline.push({ "$lookup": $lookup });


      const $project = {
        _id: 1,
        username: "$user.username",
        email: "$user.email",
        earnings: 1,
        amount: 1
      }

      // project
      pipeline.push({ "$project": $project });

      //If search is applied
      if (search) {
        pipeline.push({
          "$match": {
            "$or": [
              { "username": new RegExp(search) },
              { "email": new RegExp(search, "i") },
              // { "code": new RegExp(search) }
            ]
          }
        });
      }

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
      const referralData = await model.referCode.findOne(countQuery).select(['referral_count']);

      //Get Data
      const result = await model.referCode.aggregate(pipeline);

      console.log("Total Referrals Count", referralData.referral_count);
      console.log("Total Result", result.length);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': referralData.referral_count,
        'recordsFiltered': referralData.referral_count,
        'data': result
      });

    } catch (error) {
      console.error("Error in Referral-Management user referral Table Api :", error);
      req.flash("error", "Something went wrong while loading user referral table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.referralUpdate = async (req, res) => {
    try {
      let referralData = await model.referCode.find({});
      for (let referral of referralData) {
        let user = await model.user.findOne({ _id: referral.userId });
        await model.referCode.updateOne({ _id: referral._id }, { $set: { username: user?.username, email: user?.email } });
      }
      return res.status(200).send({
        status: "success",
        message: "Updated bonus details."
      })
    } catch (error) {
      console.log('catch Error in referralUpdate:', error);
      return res.status(500).send({
        status: "fail",
        message: "something went wrong.",
        data: null
      })
    }
  }

  return module
};