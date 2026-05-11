const config = require("../../../config/constants.js");
const { getFeaturedMatches, getSingleMatch, getSingleMatchWithDetails, registerWebHook, registerFantasyWebHook } = require("./../../utils/cricketAPI.js");
const { toObjId } = require('../../../helper/helper.js');
const moment = require('moment');
const momenttz = require('moment-timezone');
// let timezone = momenttz.tz.guess();
const { json } = require("express");

module.exports = (services, model) => {
  const module = {};

  //carousel managment table
  module.contestManagementView = async (req, res) => {
    try {
      console.log(`contest-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/contest-management/contest-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "contest-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Carousel-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.contestTable = async (req, res) => {
    try {
      console.log(`Contest Table Api Called:`);
      // const { entry_fee_from = "", entry_fee_to = "", contest_type = "", date_range = "", contest_size_min = "", contest_size_max = "" } = req.query?.filters || {};
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req?.query?.search?.value;
      let search = req?.query['search[value]'];
      let entry_fee_from = req?.query["filters[entry_fee_from]"];
      let entry_fee_to = req?.query["filters[entry_fee_to]"];
      let contest_type = req?.query["filters[contest_type]"];
      let date_range = req?.query["filters[date_range]"];
      let contest_size_min = req?.query["filters[contest_size_min]"];
      let contest_size_max = req?.query["filters[contest_size_max]"];
      let order = req?.query['order[0][column]']
      // if(req?.query?.order){
      let columns = req?.query[`columns[${order}][data]`];
      // }
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = {
        isDeleted: false
      }
      if (entry_fee_from || entry_fee_to) {
        $match["entry_fees"] = {};
        if (entry_fee_from) {
          $match["entry_fees"]['$gte'] = entry_fee_from
        }
        if (entry_fee_to) {
          $match["entry_fees"]['$lte'] = entry_fee_to
        }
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
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        $match['$or'] = [
          { "contest_name": new RegExp(escapedSearch, "i") },
          { "contest_type": new RegExp(escapedSearch, "i") },
          // { "match_details.match_name": new RegExp(search, "i") },
          // { "match_details.tournament_name": new RegExp(search, "i") },
        ]
      }

      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $project = {
        _id: 1,
        contest_name: 1,
        contest_type: 1,
        contest_status: 1,
        contest_size: 1,
        joinCount: 1,
        match_details: 1,
        estimated_price_pool: 1,
        active_status: 1,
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
      const totalContestCount = await model.contest.countDocuments(countQuery);

      //Get Data
      const result = await model.contest.aggregate(pipeline);

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestCount,
        'recordsFiltered': totalContestCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in Contest-Management contest Table Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.contestActionPage = async (req, res) => {
    try {
      console.log("Contest Action Page Called :", req.params);
      let { contestId } = req.params;
      let contest = '';
      let slug = "add";
      let matches = [];
      if (contestId) {
        slug = "edit";
        
        contest = await model.contest.findOne({ _id: contestId, status: "Upcoming" });
        
        if (!contest) {
          req.flash("error", "contest not found!!");
          return res.redirect("/admin/contestManagement");
        }
      
        if (contest.match_details.start_date <= (Date.now() + (30 * 1000))) {
          req.flash("error", "Cannot edit contest because it's ongoing!!");
          return res.redirect("/admin/contestManagement");
        }

        if (contest.joinCount > 0) {
          req.flash("error", "Cannot edit contest because users already joined contest!!");
          return res.redirect("/admin/contestManagement");
        }

        matches.push(contest.match_details)
      } else {
        // matches = await getFeaturedMatches('upcoming')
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
      }

      if (!matches.length && slug == "add") {
        req.flash("error", "No upcoming match available to create contest!!");
        return res.redirect("/admin/contestManagement");
      }

      return res.render("admin/contest-management/contestActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        matches: matches,
        contest: contest,
        alias: "contest-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in contest Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/contestManagement");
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
      return res.redirect("/admin/contestManagement");
    }
  }

  // add carousel
  module.addContest = async (req, res) => {
    try {
      console.log(`Contest-Management Add Contest Api Called :`, req.body);
      const {
        contest_name,
        contest_type,
        team_entry_per_player,
        contest_size,
        entry_fee,
        no_of_winners,
        admin_profit,
        matchId,
        prize
      } = req.body;

      if (contest_type == 'multiple' && !team_entry_per_player) {
        req.flash("error", "Entry per player is requied!!");
        return res.redirect("/admin/contestManagement");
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
        auto_prize_breakdowns.push({
          range: { from: Number(range[0]), to: Number(range[1]) || Number(range[0]) },
          price: Number(value)
        })
        if (range.length > 1 && range[0] !== range[1]) {
          const amount = (range[1] - range[0]) * value;
          pool_price += amount;
        } else {
          pool_price += (1 * value);
        }
      }


      // find the match with given match_key
      let match = await model.matchInfo.findOne({matchId:matchId})
      if(match){
        match = match?.data;
      }else{
        match = await getSingleMatchWithDetails(matchId);
      }

     
      const contest = await model.contest.create({
        contest_name: contest_name,
        contest_type: contestType,
        contest_category: contest_category,
        teams_per_user: team_entry_per_player,
        admin_profit: admin_profit,
        entry_fees: entry_fee,
        contest_status: 'Upcoming',
        contest_size: contest_size,
        no_of_winners: no_of_winners,
        auto_prize_breakdowns: auto_prize_breakdowns,
        match_details: match,
        estimated_price_pool: pool_price,
        createdBy: req.session.admin._id
        // match_details: {
        //   matchId: match.matchId,
        //   match_name: match.name,
        //   match_shortname: match.short_name,
        //   tournament_key: match.tournament.key,
        //   tournament_name: match.tournament.name,
        //   tournament_shortname: match.tournament.short_name,
        //   start_date: (match.start_at * 1000)
        // },
      })

      req.flash("success", "Contest created successfully!!");
      return res.redirect("/admin/contestManagement");
    } catch (error) {
      console.log("error in add contest API", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/contestManagement");
    }
  }

  // edit contest
  module.editContest = async (req, res) => {
    try {
      console.log(`Contest-Management Edit Contest Api Called :`, req.body);

      const { contestId, contest_size, no_of_winners, admin_profit, prize } = req.body;

      if (!contestId) {
        req.flash("error", "Invalid Request!!");
        return res.redirect("/admin/contestManagement");
      }

      if (!contest_size || !no_of_winners || !admin_profit || !Object.keys(prize).length) {
        req.flash("error", "Required fields are missing!!");
        return res.redirect("/admin/contestManagement");
      }

      const contest = await model.contest.findOne({ _id: contestId });

      if (!contest) {
        req.flash("error", "Contest not found!!");
        return res.redirect("/admin/contestManagement");
      }

      if (contest.match_details.start_date <= (Date.now() + (30 * 1000))) {
        req.flash("error", "Cannot edit contest because it's ongoing!!");
        return res.redirect("/admin/contestManagement");
      }

      if (contest.joinCount > 0) {
        req.flash("error", "Cannot edit contest because users already joined contest!!");
        return res.redirect("/admin/contestManagement");
      }

      const match = await getSingleMatchWithDetails(contest.match_details.matchId);
     

      if (match?.matchInfo?.complete == false) {
        req.flash("error", "Cannot edit contest because match already ongoing!!");
        return res.redirect("/admin/contestManagement");
      }

      const auto_prize_breakdowns = [];

      for (const [key, value] of Object.entries(prize)) {
        let range = key.split('_');
        auto_prize_breakdowns.push({
          range: { from: range[0], to: range[1] || range[0] },
          price: value
        })
      }

      const updatedContest = await model.contest.updateOne({ _id: contestId }, {
        $set: {
          contest_size: contest_size,
          no_of_winners: no_of_winners,
          admin_profit: admin_profit,
          auto_prize_breakdowns: auto_prize_breakdowns
        }
      });
      req.flash('success', "Contest updated successfully.!!")
      return res.redirect("/admin/contestManagement");
    } catch (error) {
      console.error("error in edit contest post api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/contestManagement");
    }
  }

  // view contest
  module.viewContest = async (req, res) => {
    try {
      console.log("View Contest API called", req.params.contestId);
      const contest = await model.contest.findOne({ _id: req.params.contestId });
      
      if (!contest) {
        req.flash("error", "contest not found!!");
        return res.redirect("/admin/contestManagement");
      }
      return res.render("admin/contest-management/viewContest.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        contest: contest,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "contest-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view contest :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/contestManagement");
    }
  }

  // delete contest
  module.deleteContest = async (req, res) => {
    try {
      console.log(`Contest-Management Delete Contest Api Called :`, req.params);

      const { contestId } = req.params;

      if (!contestId) {
        req.flash("error", "carousel not found!");
        return res.send("fail");
      }

      const contest = await model.contest.findOne({ _id: contestId });
      if (!contest) {
        console.error("contest did not get deleted", contest);
        req.flash("error", "Contest not found!!");
        return res.send("fail");
      }

      if (contest.active_status && contest.joinCount > 0 && (contest.contest_status == "Upcoming" || contest.contest_status == "Ongoing")) {
        console.error("contest did not get deleted", contest.active_status, contest.joinCount, contest.contest_status);
        req.flash("error", "You can not delete contest because users have already joined!!");
        return res.send("fail");
      }

      await model.contest.updateOne({ _id: contestId }, { $set: { isDeleted: true } });

      req.flash("success", "contest deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting contest", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update contest status
  module.toggleContestStatus = async (req, res) => {
    try {
      console.log(`contest-Management Toggle contest Status Api Called :`, req.params, req.body);
      const { contestId } = req.params;
      const { status } = req.body;
      if (!contestId) {
        console.error("Contest ID not given");
        return res.send({
          status: "fail",
          message: "Contest not found."
        });
      }
      const contest = await model.contest.findOne({ _id: contestId });

      if (!contest) {
        console.error("Contest not found");
        return res.send({
          status: "fail",
          message: "Contest not found."
        });
      }

      if (contest.status == "Completed") {
        return res.send({
          status: "fail",
          message: "Match for this contest already completed."
        });
      }

      if (contest.joinCount > 0 && status == "inactive") {
        return res.send({
          status: "fail",
          message: "Users already joined, you cannot deactivate this contest."
        });
      }

      if (contest.contest_status == "Ongoing" && status == "inactive") {
        return res.send({
          status: "fail",
          message: "Contest already started."
        });
      }

      if ((contest.match_details.start_date <= (Date.now() + 1800000)) && status == "inactive") {
        return res.send({
          status: "fail",
          message: "Less than 30 minutes remaining for the match, cannot dactivate contest now."
        });
      }

      const active_status = (req.body.status == "active") ? true : false;

      const contestNew = await model.contest.updateOne({ _id: contestId }, {
        $set: { active_status: active_status }
      });
      if (!contestNew.acknowledged) {
        return res.send({
          status: "fail",
          message: "Contest status not updated."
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
        message: "Somethin went wrong."
      });
    }
  }

  module.contestDatailsView = async (req, res) => {
    try {
      console.log("Contest Details View API called", req.params);
      const { contestId } = req.params;

      const contest = await model.contest.findOne({ _id: contestId });
      if (!contest) {
        req.flash('error', 'Contest not found.')
        return res.redirect("/admin/contestManagement");
      }
      // let dateTime = moment(contest.match_details.matchInfo.matchStartTimestamp).format('LLL');
      let dateTime = momenttz(contest.match_details.matchInfo.matchStartTimestamp).tz("Asia/Kolkata").format('LLL');
      return res.render("admin/contest-management/contestDetails.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        contest: contest,
        dateTime:dateTime,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "contest-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error while loading contestDatailsView page", error);
      req.flash('error', 'Something went wrong.')
      return res.redirect("/admin/contestManagement");
    }
  }

  module.contestEntriesTable = async (req, res) => {
    try {
      console.log(`Contest Entry Table Api Called`, req.params); //JSON.stringify(req.query,null,2)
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

      const $match = { contest_id: toObjId(req.params.contestId) }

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
      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestEntriesCount,
        'recordsFiltered': totalContestEntriesCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in Contest-Management contest participants Table Api :", error);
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