const config = require("../../../config/constants.js");
const { getFeaturedMatches, getSingleMatch, getSingleMatchWithDetails, registerWebHook, registerFantasyWebHook } = require("./../../utils/cricketAPI.js");
const { toObjId } = require('../../../helper/helper.js');
const moment = require('moment');
// const momenttz = require('moment-timezone');
// let timezone = momenttz.tz.guess();
const { json } = require("express");

module.exports = (services, model) => {
  const module = {};

  //Templates managment table
  module.monkeyPicksManagementView = async (req, res) => {
    try {
      console.log(`monkeyPicksManagementView Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/monkeyPicks-management/monkeyPicks-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "monkeyPicks-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in MonkeyPicks-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.monkeyPicksTable = async (req, res) => {
    try {
      console.log(`monkeyPicksTable Api Called`); //JSON.stringify(req.query,null,2)
      
      const { entry_fee_from = "", entry_fee_to = "", contest_type = "", date_range = "", contest_size_min = "", contest_size_max = "" } = req.query?.filters || {};
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req?.query?.search?.value;
      let search = req?.query['search[value]']
      // console.log('req?.query:',req?.query);
      // console.log('req?.query?.order[0]:',req?.query['order[0][column]']);
      let columns = '_id';
      let order = req?.query['order[0][column]']
      
      if(order != '0'){
       columns = req?.query[`columns[${order}][data]`];
      }
     
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = {
        isDeleted: false
      }

      if (entry_fee_from) {
        $match["entry_fees"] = { $gte: entry_fee_from }
      }

      if (entry_fee_to) {
        $match["entry_fees"] = { $lte: entry_fee_to }
      }

      if (contest_type) {
        $match["contest_type"] = contest_type;
      }

      if (contest_size_min || contest_size_max) {
        $match["contest_size"] = {}
        if (contest_size_min) {
          $match["contest_size"]['$gte'] = contest_size_min
        }
        if (contest_size_max) {
          $match["contest_size"]['$lte'] = contest_size_max
        }
      }

      if (search) {
        $match['$or'] = [
          { "monkeyPicks_name": { $regex: `.*${search}.*`, $options: "i" } },
          { "per_user_entries_type": { $regex: `.*${search}.*`, $options: "i" } },
          { "monkeyPicks_type": { $regex: `.*${search}.*`, $options: "i" } },
          { "total_prize_pool": { $regex: `.*${search}.*`, $options: "i" } }
        ]
        // $match['$or'] = [
        //   { "template_name": new RegExp(search, "i") },
        //   { "contest_type": new RegExp(search, "i") },
        //   { "template_type": new RegExp(search, "i") },
        //   { "participate_type": new RegExp(search, "i") }
        // ]
      }

      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $project = {
        _id: 1,
        monkeyPicks_name: 1,
        entry_fees:1,
        estimated_price_pool:1,
        monkeyPicks_type: 1,
        per_user_entries_type: 1,
        status: 1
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
     
      
      //Get Count
      const totalContestCount = await model.monkeyPicks.countDocuments(countQuery);

      //Get Data
      const result = await model.monkeyPicks.aggregate(pipeline);

      console.log("Total Contests", totalContestCount);
      console.log("Total Result", result);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestCount,
        'recordsFiltered': totalContestCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in monkeyPicks-Management monkeyPicks Table Api :", error);
      req.flash("error", "Something went wrong while loading monkeyPicks table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.monkeyPicksActionPage = async (req, res) => {
    try {
      console.log("MonkeyPicks Action Page Called :", req.params);
      let { monkeyPicksId } = req.params;
      let monkeyPicks = '';
      let slug = "add";
      if (monkeyPicksId) {
        slug = "edit";
        monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId});
        if (!monkeyPicks) {
          req.flash("error", "contest not found!!");
          return res.redirect("/admin/monkeyPicksManagement");
        }
      }

      return res.render("admin/monkeyPicks-management/monkeyPicksActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        monkeyPicks: monkeyPicks,
        alias: "monkeyPicks-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in monkeyPicks Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  module.copyMonkeyPicksPage = async (req, res) => {
    try {
      console.log("Copy Templates Action Page Called :", req.params);
      let { templateId } = req.params;
      let template = '';
      if (templateId) {
        const copy = await model.monkeyPicks.findById(templateId);
        if (!copy) {
          req.flash("error", "Template not found!!");
          return res.redirect("/admin/monkeyPicksManagement");
        }
        template = await model.monkeyPicks.create({
          template_name: copy?.template_name,
          contest_type: copy?.contest_type,
          contest_category: copy?.contest_category,
          template_type: copy?.template_type,
          participate_type: copy?.participate_type,
          matchFormat: copy?.matchFormat,
          teams_per_user: copy?.teams_per_user,
          admin_profit: copy?.admin_profit,
          entry_fees: copy?.entry_fees,
          contest_size: copy?.contest_size,
          no_of_winners: copy?.no_of_winners,
          auto_prize_breakdowns: copy?.auto_prize_breakdowns,
          estimated_price_pool: copy?.estimated_price_pool,
          createdBy: copy?.createdBy
        });
      }
      
      return res.redirect("/admin/monkeyPicksManagement");
    } catch (error) {
      console.log("Error in monkeyPicks Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  module.getUpcomingMatchDetails = async (req, res) => {
    try {
      console.log("getUpcomingMatchDetails Called :");
      let matches = [];
        matches = await model.match.findOne({type: "upcoming" });
        function extractMatchInfo(data) {
          const matchesInfos = [];
          let allUpcomingMatches = [];
          data.forEach(item => {
            if (item.seriesMatches) {
              item.seriesMatches.forEach(seriesMatch => {
                if (seriesMatch.seriesAdWrapper && seriesMatch.seriesAdWrapper.matches) {
                  // allUpcomingMatches.push(...seriesMatch.seriesAdWrapper.matches);
                  seriesMatch.seriesAdWrapper.matches.forEach(async matches => {
                    let matchFormat = matches.matchInfo.matchFormat;
                    if(matchFormat != 'HUN'){
                      allUpcomingMatches.push(matches);
                    }
                  })
                }
              });
            }
          });
          allUpcomingMatches.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);
          for (let i = 0; i < allUpcomingMatches.length; i++) {
                let date = Number(allUpcomingMatches[i].matchInfo.startDate)
                let matchDate = moment(date).format('LLL');
                // let utcTimestamp = parseFloat(allUpcomingMatches[i].matchInfo.startDate)/ 1000 ;
                // let utcMoment = momenttz.unix(utcTimestamp);
                // let istMoment = utcMoment.tz(timezone);
                // let matchDate = istMoment.format('LLL');
                matchesInfos.push({ team1name: allUpcomingMatches[i].matchInfo.team1.teamSName, team2name: allUpcomingMatches[i].matchInfo.team2.teamSName, matchId: allUpcomingMatches[i].matchInfo.matchId ,matchDate : matchDate});
          }
          return matchesInfos;
        }
        if(matches){
          matches = matches?.data?.typeMatches || [];
          if(matches?.length>0){
            matches = extractMatchInfo(matches);
          }
        }

      return res.send(matches);

    } catch (error) {
      console.log("Error in contest Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
    }
  }

  // add carousel
  module.addMonkeyPicks = async (req, res) => {
    try {
      console.log(`MonkeyPicks-Management Add MonkeyPicks Api Called :`, req.body);
      const {
        monkeyPicks_name,
        // fee_type,
        entry_fee,
        participate_type,
        contest_size,
        per_user_entries_type,
        teams_per_user,
        monkeyPicks_type,
        monkey_jackpot_type,
        monkey_jackpot,
        // total_prize_pool,
        no_of_winners,
        prize,
        prizeprcnt,
        admin_profit
      } = req.body;

      if (per_user_entries_type == 'yes' && !teams_per_user) {
        req.flash("error", "Entry per player is requied!!");
        return res.redirect("/admin/monkeyPicksManagement");
      }

      const auto_prize_breakdowns = [];
      let pool_price = 0;
      for (const [key, value] of Object.entries(prize)) {
        let range = key.split('_');
        let percentValue = Object.entries(prizeprcnt).find(([k,v])=>{
                                          return k == key
                                           });
        auto_prize_breakdowns.push({
          range: { from: +range[0], to: +range[1] || +range[0] },
          price: +value,
          percent: +percentValue[1]
        })
        if (range.length > 1 && range[0] !== range[1]) {
          const amount = ((+range[1] + 1) - +range[0]) * +value;
          pool_price += +amount;
        } else {
          pool_price += (1 * value);
        }
      }
      

      const monkeyPicksAvailable = await model.monkeyPicks.countDocuments({ 
        contest_size:contest_size,
        estimated_price_pool:pool_price,
        monkeyPicks_type:monkeyPicks_type,
        participate_type:participate_type,
        status:true,
        isDeleted : false
      });
      if(monkeyPicksAvailable > 0){
        req.flash("error", "MonkeyPicks is already available so please update your monkeyPicks.");
        return res.redirect("/admin/monkeyPicksManagement");
      }

      const contest = await model.monkeyPicks.create({
        monkeyPicks_name: monkeyPicks_name,
        // fee_type: fee_type,
        entry_fees: entry_fee || 0,
        participate_type: participate_type || 'no_limit',
        contest_size: contest_size,
        per_user_entries_type: per_user_entries_type || 'no',
        teams_per_user: teams_per_user || 0,
        monkeyPicks_type: monkeyPicks_type,
        monkey_jackpot_type: monkey_jackpot_type,
        monkey_jackpot: monkey_jackpot,
        // total_prize_pool: total_prize_pool,
        no_of_winners: no_of_winners,
        admin_profit: admin_profit,
        auto_prize_breakdowns: auto_prize_breakdowns,
        estimated_price_pool: pool_price,
        createdBy: req.session.admin._id
      })
      req.flash("success", "MonkeyPicks created successfully!!");
      return res.redirect("/admin/monkeyPicksManagement");
    } catch (error) {
      console.log("error in add MonkeyPicks API", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  // edit contest
  module.editMonkeyPicks = async (req, res) => {
    try {
      console.log(`Edit MonkeyPicks Api Called :`, req.body);

      const { monkeyPicksId, monkeyPicks_name, contest_size, monkeyPicks_type, participate_type, per_user_entries_type, teams_per_user, total_prize_pool, no_of_winners, prize, prizeprcnt, admin_profit } = req.body;

      if (!monkeyPicksId) {
        req.flash("error", "Invalid Request!!");
        return res.redirect("/admin/monkeyPicksManagement");
      }

      if (!contest_size || !no_of_winners || !Object.keys(prize).length) {
        req.flash("error", "Required fields are missing!!");
        return res.redirect("/admin/monkeyPicksManagement");
      }

      const monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId });

      if (!monkeyPicks) {
        req.flash("error", "Monkey Picks not found!!");
        return res.redirect("/admin/monkeyPicksManagement");
      }

      const auto_prize_breakdowns = [];
      let pool_price = 0;
      for (const [key, value] of Object.entries(prize)) {
        let range = key.split('_');
        let percentValue = Object.entries(prizeprcnt).find(([k,v])=>{
                                          return k == key
                                           });
        auto_prize_breakdowns.push({
          range: { from: +range[0], to: +range[1] || +range[0] },
          price: +value,
          percent: +percentValue[1]
        })
        if (range.length > 1 && range[0] !== range[1]) {
          const amount = ((+range[1] + 1) - +range[0]) * +value;
          pool_price += +amount;
        } else {
          
          pool_price += (1 * value);
        }
      }
     
      const monkeyPicksAvailable = await model.monkeyPicks.countDocuments({ 
        _id:{$ne:monkeyPicksId},
        monkeyPicks_name:monkeyPicks_name,
        contest_size:contest_size,
        estimated_price_pool:pool_price,
        monkeyPicks_type:monkeyPicks_type,
        participate_type:participate_type,
        per_user_entries_type:per_user_entries_type,
        status:true,
        isDeleted: false
      });
    
      if(monkeyPicksAvailable > 0){
        req.flash("error", "Monkey picks is already available so please update your monkey picks.");
        return res.redirect("/admin/monkeyPicksManagement");
      }
      await model.monkeyPicks.updateOne({ _id: monkeyPicksId }, {
        $set: {
          monkeyPicks_name:monkeyPicks_name,
          contest_size: contest_size,
          per_user_entries_type:per_user_entries_type,
          teams_per_user:teams_per_user,
          // total_prize_pool:total_prize_pool,
          no_of_winners: no_of_winners,
          auto_prize_breakdowns: auto_prize_breakdowns,
          monkeyPicks_type:monkeyPicks_type,
          participate_type:participate_type,
          estimated_price_pool: pool_price,
          admin_profit: admin_profit
        }
      });


      req.flash('success', "Monkey picks updated successfully!!!.")
      return res.redirect("/admin/monkeyPicksManagement");
    } catch (error) {
      console.error("error in edit monkey picks post api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  // view monkeyPicks
  module.viewMonkeyPicks = async (req, res) => {
    try {
      console.log("View MonkeyPicks API called", req.params.monkeyPicksId);
      const monkeyPicks = await model.monkeyPicks.findOne({ _id: req.params.monkeyPicksId });
      
      if (!monkeyPicks) {
        req.flash("error", "monkeyPicks not found!!");
        return res.redirect("/admin/monkeyPicksManagement");
      }
      return res.render("admin/monkeyPicks-management/viewMonkeyPicks.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        monkeyPicks: monkeyPicks,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "monkeyPicks-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view MonkeyPicks :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  // delete Templates
  module.deleteMonkeyPicks = async (req, res) => {
    try {
      console.log(`Delete MonkeyPicks Api Called :`, req.params);

      const { monkeyPicksId } = req.params;

      if (!monkeyPicksId) {
        req.flash("error", "monkeyPicksId not found!");
        return res.send("fail");
      }

      const monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId });
      if (!monkeyPicks) {
        console.error("monkeyPicks did not get deleted", monkeyPicks);
        req.flash("error", "monkeyPicks not found!!");
        return res.send("fail");
      }

      await model.monkeyPicks.updateOne({ _id: monkeyPicksId }, { $set: { isDeleted: true } });

      req.flash("success", "MonkeyPicks deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting monkeyPicks", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update MonkeyPicks status
  module.toggleMonkeyPicksStatus = async (req, res) => {
    try {
      console.log(`Toggle MonkeyPicks Status Api Called :`, req.params, req.body);
      const { monkeyPicksId } = req.params;
      const { status } = req.body;
      if (!monkeyPicksId) {
        console.error("MonkeyPicks ID not given");
        return res.send({
          status: "fail",
          message: "MonkeyPicks not found."
        });
      }
      const monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId });

      if (!monkeyPicks) {
        console.error("MonkeyPicks not found");
        return res.send({
          status: "fail",
          message: "MonkeyPicks not found."
        });
      }
      const monkeyPicksAvailable = await model.monkeyPicks.countDocuments({ 
        _id:{$ne:monkeyPicksId},
        monkey_jackpot_type:monkeyPicks.monkey_jackpot_type,
        status:true,
        isDeleted: false
      }); 
      
      if(monkeyPicksAvailable > 0){
        return res.send({
          status: "fail",
          message: "MonkeyPicks is already available so please update your monkeyPicks."
        });
      }
      const monkeyPicks_status = (status == "active") ? true : false;

      const monkeyPicksNew = await model.monkeyPicks.updateOne({ _id: monkeyPicksId }, {
        $set: { status: monkeyPicks_status }
      });
      if (!monkeyPicksNew.acknowledged) {
        return res.send({
          status: "fail",
          message: "MonkeyPicks status not updated."
        });
      }
      return res.send({
        status: "success",
        message: "Status updated successfully."
      });
    } catch (error) {
      console.error("Error while monkeyPicks status update", error);
      req.flash("error", "Something went wrong!!");
      return res.send({
        status: "fail",
        message: "Something went wrong."
      });
    }
  }

  module.monkeyPicksDatailsView = async (req, res) => {
    try {
      console.log("MonkeyPicks Details View API called", req.params);
      const { monkeyPicksId } = req.params;

      const monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId });
      if (!monkeyPicks) {
        req.flash('error', 'MonkeyPicks not found.')
        return res.redirect("/admin/monkeyPicksManagement");
      }
      let dateTime = moment(monkeyPicks.createdAt).format('LLL');
      return res.render("admin/monkeyPicks-management/monkeyPicksDetails.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        template: monkeyPicks,
        dateTime:dateTime,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "monkeyPicks-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error while loading monkeyPicksDatailsView page", error);
      req.flash('error', 'Something went wrong.')
      return res.redirect("/admin/monkeyPicksManagement");
    }
  }

  module.monkeyPicksEntriesTable = async (req, res) => {
    try {
      console.log(`MonkeyPicks Entry Table Api Called`, req.params); //JSON.stringify(req.query,null,2)
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req.query.search.value;
      let search = req?.query['search[value]']
      let order = req?.query['order[0][column]']
      let columns = req?.query[`columns[${order}][data]`];
      // const columns = req.query.columns[req.query.order[0].column].data;
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = { contest_id: toObjId(req.params.monkeyPicksId) }

      if (search) {
        $match[`team_name`] = new RegExp(search, "i");
      }

      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $project = {
        _id: 1,
        team_name: 1,
        rank: 1,
        points: 1,
        win_prize: 1,
        user_id: 1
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

      //Get Count
      const totalContestEntriesCount = await model.contestParticipants.countDocuments(countQuery);

      //Get Data
      const result = await model.contestParticipants.aggregate(pipeline);

      console.log("Total Contests", totalContestEntriesCount);
      console.log("Total Result", result.length);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestEntriesCount,
        'recordsFiltered': totalContestEntriesCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in Contest-MonkeyPicks-Management contest participants Table Api :", error);
      req.flash("error", "Something went wrong while loading contest participants!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  return module
};