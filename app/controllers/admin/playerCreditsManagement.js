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
  module.teamPlayersView = async (req, res) => {
    try {
      console.log(`contest-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/team-players/teamPlayers-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "team-players",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Carousel-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.getTeamList = async (req, res) => {
    try {
      console.log(`Team List Table Api Called:`);
      // const { entry_fee_from = "", entry_fee_to = "", contest_type = "", date_range = "", contest_size_min = "", contest_size_max = "" } = req.query?.filters || {};
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req?.query?.search?.value;
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]']
      // if(req?.query?.order){
      let columns = req?.query[`columns[${order}][data]`];
      // }
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];

      const $match = {}


      if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        $match['$or'] = [
          { "type": new RegExp(escapedSearch, "i") },
          { "matchFormat": new RegExp(escapedSearch, "i") },
          { "matchType": new RegExp(escapedSearch, "i") }
        ]
      }

      const countQuery = $match;

      //match
      pipeline.push({ "$match": $match });

      const $project = {
        _id: 1,
        matchId: 1,
        type: 1,
        matchFormat: 1,
        matchType: 1,
        teams: 1,
        matchStartTimestamp: 1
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
      const totalContestCount = await model.matchPlayers.countDocuments(countQuery);

      //Get Data
      const result = await model.matchPlayers.aggregate(pipeline);
      
      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': totalContestCount,
        'recordsFiltered': totalContestCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in getTeamListTable Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.playerDetails = async (req, res) => {
    try {
      console.log("playerDetails Called :",req.params);
      let matches = await model.matchPlayers.findOne({_id: req.params.matchId });
      let playersData = [];
      Object.entries(matches?.teams).forEach(([key, val]) => {
        playersData.push(...Object.values(val.players))
      })
      let playerData = playersData.find(player => player.id == req.params.Id);
      // console.log('playerData',playerData);
      return res.send({status:'success',data:playerData});

    } catch (error) {
      console.log("Error in contest Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/contestManagement");
    }
  }

  module.updatePlayerDetails = async (req, res) => {
    try {
      console.log(`updatePlayerDetails Api Called :`);
      const {id,playerId,credit_points,average,rank} = req.body;
      let matchesDetails = await model.matchPlayers.findOne({_id: id });
      if(['recent','live'].includes(matchesDetails.type)){
        return res.send({status:"fail"});
      }
      let teamId;
      Object.entries(matchesDetails?.teams).forEach(([key, val]) => {
        Object.values(val.players).forEach(player => {
          if(+player.id == +playerId){
            teamId = player.teamId;
          }
        })
      })
      let update = {};
      let credit_pointskey = `teams.${teamId}.players.${playerId}.credit_points`;
      update[credit_pointskey] = +credit_points;
      let averagekey = `teams.${teamId}.players.${playerId}.average`;
      update[averagekey] = +average;
      let rankkey = `teams.${teamId}.players.${playerId}.rank`;
      update[rankkey] = +rank;
      console.log('update',JSON.stringify(update,null,2));
      await model.matchPlayers.updateOne({ _id: id }, update);
      return res.send({status:"success"});
    }catch (error) {
      console.log("Error in updatePlayerDetails Api Called", error);
      return res.send({status:"fail"});
    }
  }

  // view contest
  module.viewTeamPlayers = async (req, res) => {
    try {
      console.log("viewTeamPlayers API called", req.params.Id);
      const matchPlayersData = await model.matchPlayers.findOne({ _id: req.params.Id });
      
      if (!matchPlayersData) {
        req.flash("error", "Team not found!!");
        return res.redirect("/admin/TeamPlayersManagement");
      }
      return res.render("admin/team-players/viewPlayersList.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        id: req.params.Id,
        type: matchPlayersData?.type,
        alias: "team-players",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view Team Players :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/TeamPlayersManagement");
    }
  }

  module.getPlayersList = async (req, res) => {
    try {
      console.log(`getPlayersList Api Called:`);
      //Get Data
      const result = await model.matchPlayers.findOne({ _id: req.params.Id });
      // console.log('result',result);
      let playerData = [];
      if(result){
        Object.entries(result?.teams).forEach(([key, val]) => {
          playerData.push(...Object.values(val.players))
        })
      }
      playerData.sort((a,b)=>a.rank -b.rank)
      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': playerData?.length > 0 ? playerData.length : 0,
        'recordsFiltered': playerData?.length > 0 ? playerData.length : 0,
        'data': playerData
      });

    } catch (error) {
      console.log("Error in getTeamListTable Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  // delete contest
  module.deleteTeam = async (req, res) => {
    try {
      console.log(`deleteTeam Api Called :`, req.params);

      const { Id } = req.params;

      if (!Id) {
        req.flash("error", "MatchId required!");
        return res.send("fail");
      }

      const matchPlayer = await model.matchPlayers.findOne({ _id: Id });
      if (!matchPlayer) {
        req.flash("error", "match not found!!");
        return res.send("fail");
      }
      if(['recent','live'].includes(matchPlayer?.type)){
        req.flash("error", "You can not delete if match is live or recent.");
        return res.send("fail");
      }
      await model.matchPlayers.deleteOne({ _id: Id });

      req.flash("success", "Match deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting match", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  return module
};