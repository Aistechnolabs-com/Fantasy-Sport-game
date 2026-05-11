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
  module.templatesManagementView = async (req, res) => {
    try {
      console.log(`templatesManagementView Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/templates-management/templates-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "templates-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Templates-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.templatesTable = async (req, res) => {
    try {
      console.log(`templatesTable Api Called`); //JSON.stringify(req.query,null,2)
      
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
          { "template_name": { $regex: `.*${search}.*`, $options: "i" } },
          { "contest_type": { $regex: `.*${search}.*`, $options: "i" } },
          { "matchFormat": { $regex: `.*${search}.*`, $options: "i" } }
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
        template_name: 1,
        contest_type: 1,
        status: 1,
        contest_size: 1,
        estimated_price_pool: 1,
        template_type: 1,
        participate_type: 1,
        matchFormat: 1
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
      const totalContestCount = await model.templates.countDocuments(countQuery);

      //Get Data
      const result = await model.templates.aggregate(pipeline);

      console.log("Total Contests", totalContestCount);
      console.log("Total Result", result.length);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestCount,
        'recordsFiltered': totalContestCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in template-Management tamplate Table Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.templatesActionPage = async (req, res) => {
    try {
      console.log("Templates Action Page Called :", req.params);
      let { templateId } = req.params;
      let template = '';
      let slug = "add";
      let matches = [];
      if (templateId) {
        slug = "edit";
   
        template = await model.templates.findOne({ _id: templateId});
       
        if (!template) {
          req.flash("error", "contest not found!!");
          return res.redirect("/admin/templatesManagement");
        }
      }

      return res.render("admin/templates-management/templateActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        matches: matches,
        template: template,
        alias: "templates-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in template Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
    }
  }

  module.copyTemplatesPage = async (req, res) => {
    try {
      console.log("Copy Templates Action Page Called :", req.params);
      let { templateId } = req.params;
      let template = '';
      if (templateId) {
        const copy = await model.templates.findById(templateId);
        if (!copy) {
          req.flash("error", "Template not found!!");
          return res.redirect("/admin/templatesManagement");
        }
        template = await model.templates.create({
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
      
      return res.redirect("/admin/templatesManagement");
    } catch (error) {
      console.log("Error in template Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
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
  module.addTemplates = async (req, res) => {
    try {
      console.log(`Contest-Management Add Contest Api Called :`, req.body);
      const {
        template_name,
        contest_type,
        template_type,
        participate_type,
        matchFormat,
        team_entry_per_player,
        contest_size,
        entry_fee,
        no_of_winners,
        admin_profit,
        matchId,
        prize,
        prizeprcnt
      } = req.body;

      if (contest_type == 'multiple' && !team_entry_per_player) {
        req.flash("error", "Entry per player is requied!!");
        return res.redirect("/admin/templatesManagement");
      }

      let contest_category = '';
      if (contest_size >= 10000) {
        contest_category = "Big";
      } else if (contest_size < 10000 && contest_size > 2) {
        contest_category = "Small";
      } else {
        contest_category = "Head 2 Head";
      }

      const contestType = contest_type == 'single' ? "Single Entry" : "Multiple Entry";

      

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
      

      const templateAvailable = await model.templates.countDocuments({ 
        contest_size:contest_size,
        estimated_price_pool:pool_price,
        template_type:template_type,
        participate_type:participate_type,
        matchFormat:matchFormat,
        status:true
      });
      if(templateAvailable > 0){
        req.flash("error", "Template is already available so please update your template.");
        return res.redirect("/admin/templatesManagement");
      }

      const contest = await model.templates.create({
        template_name: template_name,
        contest_type: contestType,
        contest_category: contest_category,
        template_type: template_type,
        participate_type: participate_type,
        matchFormat: matchFormat,
        teams_per_user: team_entry_per_player,
        admin_profit: admin_profit,
        entry_fees: entry_fee,
        contest_size: contest_size,
        no_of_winners: no_of_winners,
        auto_prize_breakdowns: auto_prize_breakdowns,
        estimated_price_pool: pool_price,
        createdBy: req.session.admin._id
      })
      req.flash("success", "Template created successfully!!");
      return res.redirect("/admin/templatesManagement");
    } catch (error) {
      console.log("error in add Template API", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
    }
  }

  // edit contest
  module.editTemplates = async (req, res) => {
    try {
      console.log(`Edit Templates Api Called :`, req.body);

      const { templateId, contest_size, template_type, participate_type, matchFormat, no_of_winners, admin_profit, prize, prizeprcnt } = req.body;

      if (!templateId) {
        req.flash("error", "Invalid Request!!");
        return res.redirect("/admin/templatesManagement");
      }

      if (!contest_size || !no_of_winners || !admin_profit || !Object.keys(prize).length) {
        req.flash("error", "Required fields are missing!!");
        return res.redirect("/admin/templatesManagement");
      }

      const template = await model.templates.findOne({ _id: templateId });

      if (!template) {
        req.flash("error", "Template not found!!");
        return res.redirect("/admin/templatesManagement");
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
     
      const templateAvailable = await model.templates.countDocuments({ 
        _id:{$ne:templateId},
        contest_size:contest_size,
        estimated_price_pool:pool_price,
        template_type:template_type,
        participate_type:participate_type,
        matchFormat:matchFormat,
        status:true
      });
    
      if(templateAvailable > 0){
        req.flash("error", "Template is already available so please update your template.");
        return res.redirect("/admin/templatesManagement");
      }
      await model.templates.updateOne({ _id: templateId }, {
        $set: {
          contest_size: contest_size,
          no_of_winners: no_of_winners,
          admin_profit: admin_profit,
          auto_prize_breakdowns: auto_prize_breakdowns,
          template_type:template_type,
          participate_type:participate_type,
          matchFormat:matchFormat,
          estimated_price_pool: pool_price
        }
      });


      req.flash('success', "Template updated successfully!!!.")
      return res.redirect("/admin/templatesManagement");
    } catch (error) {
      console.error("error in edit template post api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
    }
  }

  // view Templates
  module.viewTemplates = async (req, res) => {
    try {
      console.log("View Templates API called", req.params.templateId);
      const template = await model.templates.findOne({ _id: req.params.templateId });
      
      if (!template) {
        req.flash("error", "template not found!!");
        return res.redirect("/admin/templatesManagement");
      }
      return res.render("admin/templates-management/viewTemplate.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        template: template,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "templates-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view Templates :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/templatesManagement");
    }
  }

  // delete Templates
  module.deleteTemplates = async (req, res) => {
    try {
      console.log(`Delete Template Api Called :`, req.params);

      const { templateId } = req.params;

      if (!templateId) {
        req.flash("error", "carousel not found!");
        return res.send("fail");
      }

      const template = await model.templates.findOne({ _id: templateId });
      if (!template) {
        console.error("template did not get deleted", template);
        req.flash("error", "template not found!!");
        return res.send("fail");
      }

      await model.templates.updateOne({ _id: templateId }, { $set: { isDeleted: true } });

      req.flash("success", "Template deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting template", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update Template status
  module.toggleTemplatesStatus = async (req, res) => {
    try {
      console.log(`Toggle Templates Status Api Called :`, req.params, req.body);
      const { templateId } = req.params;
      const { status } = req.body;
      if (!templateId) {
        console.error("Template ID not given");
        return res.send({
          status: "fail",
          message: "Template not found."
        });
      }
      const template = await model.templates.findOne({ _id: templateId });

      if (!template) {
        console.error("Template not found");
        return res.send({
          status: "fail",
          message: "Template not found."
        });
      }
      const templateAvailable = await model.templates.countDocuments({ 
        _id:{$ne:templateId},
        contest_size:template.contest_size,
        estimated_price_pool:template.estimated_price_pool,
        template_type:template.template_type,
        participate_type:template.participate_type,
        matchFormat:template.matchFormat,
        status:true
      });
      
      if(templateAvailable > 0){
        return res.send({
          status: "fail",
          message: "Template is already available so please update your template."
        });
      }
      const template_status = (status == "active") ? true : false;

      const templateNew = await model.templates.updateOne({ _id: templateId }, {
        $set: { status: template_status }
      });
      if (!templateNew.acknowledged) {
        return res.send({
          status: "fail",
          message: "Template status not updated."
        });
      }
      return res.send({
        status: "success",
        message: "Status updated successfully."
      });
    } catch (error) {
      console.error("Error while carousel status update", error);
      req.flash("error", "Something went wrong!!");
      return res.send({
        status: "fail",
        message: "Something went wrong."
      });
    }
  }

  module.templatesDatailsView = async (req, res) => {
    try {
      console.log("Template Details View API called", req.params);
      const { templateId } = req.params;

      const template = await model.templates.findOne({ _id: templateId });
      if (!template) {
        req.flash('error', 'Template not found.')
        return res.redirect("/admin/templatesManagement");
      }
      let dateTime = moment(template.createdAt).format('LLL');
      return res.render("admin/templates-management/templateDetails.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        template: template,
        dateTime:dateTime,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "templates-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error while loading templatesDatailsView page", error);
      req.flash('error', 'Something went wrong.')
      return res.redirect("/admin/templatesManagement");
    }
  }

  module.templatesEntriesTable = async (req, res) => {
    try {
      console.log(`Template Entry Table Api Called`, req.params); //JSON.stringify(req.query,null,2)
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

      const $match = { contest_id: toObjId(req.params.templateId) }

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
      console.log("Error in Contest-Templates-Management contest participants Table Api :", error);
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