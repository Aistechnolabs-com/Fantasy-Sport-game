const config = require("../../../config/constants");
const helper = require("../../../helper/helper.js");
const { getMatchScoreCard } = require("../../utils/cricketAPI.js");
const { loadFantasyPoints } = require("../user/fantasyPointsCache.js");
module.exports = (services, model) => {
  const module = {};

  module.fantasyPointSystem = async (req, res) => {
    try {
      console.log(`Fantasy Point System view Api Called by ${req.session.admin.name}`);
      return res.render("admin/fantasy-point-system/fantasy-point-system.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "fantasypoint-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Fantasy Point System view Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.getFantasyPoints = async (req, res) => {
    try {
      console.log(`Get Fantasy Point Api Called`);
      let format = 'T20';
      if (req.params.format === "odi") {
        format = "ODI"
      } else if (req.params.format === "testMatch"){
        format = "Test Match"
      }

      const fantasyData = await model.fantasyPoints.findOne({format});

      return res.status(200).send({
        status : "success",
        message : "Fantasy data found.",
        data: fantasyData
      })

    } catch (error) {
      console.log("Error in Get Fantasy Point Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }
  module.updateFantasyPoints = async (req, res) => {
    try {
      let format;
      if (req.params.format === "odi") {
        format = "ODI"
      } else if (req.params.format === "testMatch"){
        format = "Test Match"
      } else if (req.params.format === "ipl"){
        format = "IPL"
      }else{
        format = 'T20'
      }
 
      let updateData = req.body.data;
      const responseData = await model.fantasyPoints.findOneAndUpdate({ format: format }, {$set: { point_system: updateData }});
      await loadFantasyPoints(model);
      return res.status(200).send({
        status : "success",
        message : "Fantasy Points Updated successfully!!!!",
        data: responseData
      })

    } catch (error) {
      console.log("Error in Get Fantasy Point Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }
 
  module.playersLastMatches = async (req, res) => {
    try {
      console.log('playersLastMatches api call:');
      let matchFormat = ['T20','ODI','Test','TEST'];
      for (let i = 0; i < matchFormat.length; i++) {
      
        let matchPlayers = await model.matchPlayers.find({ matchFormat: matchFormat[i],type:'recent'}, null, { sort: { matchStartTimestamp: 1 } });
        for (let j = 0; j < matchPlayers.length; j++) {
          let matchId = matchPlayers[j].matchId;
        
          let LastMatch = await module.playersLastMatchesUpdate(matchId, matchFormat[i]);
         
        }
      }
      return res.status(200).send({
        status: "success",
        message: "Players last matches update successfully",
        data: null
      })
    } catch (error) {
      console.log("Catch error in playersLastMatches Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }
  module.playersLastMatchesUpdate = async function (matchId, matchFormat) {
    try {
    
      console.log('playersLastMatchesUpdate matchId', matchId, matchFormat);
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId, isResult: false })
      if (isMatch && isMatch?.data?.isMatchComplete) {
        let matchScores = await model.matchScoresData.findOneAndUpdate({ 'data.matchHeader.matchId': matchId }, { $set: { isResult: true } }, { new: true });
        // if (matchScores && matchScores.data.scoreCard.length >= 2 && !['domestic','Domestic'].includes(matchScores.data.matchHeader.matchType)) {
        if (matchScores && matchScores.data.scoreCard.length >= 2) {
          let scoreCard = matchScores.data.scoreCard;
          scoreCard = scoreCard.slice(-2);
          for (let m = 0; m < scoreCard.length; m++) {
            let playerData = [];
            playerData.push(...Object.values(scoreCard[m].batTeamDetails?.batsmenData))
            for (let k = 0; k < playerData.length; k++) {
              let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchFormat, playerId: playerData[k].batId });
              if (playersLastMatches) {
                if (playersLastMatches.matches.length > 9) {
                  await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerData[k].batId }, { $pop: { matches: -1 } })
                }
                playerData[k].matchId = matchId;
                let points = matchPlayers?.teams[scoreCard[m]?.batTeamDetails?.batTeamId]?.players[playerData[k]?.batId]?.points || 0;
                playerData[k].points = points;
                let matchType = matchPlayers?.matchType || '';
                playerData[k].matchType = matchType;
                let seriesId = matchPlayers?.seriesId || 0;
                playerData[k].seriesId = seriesId;
                let seriesName = matchPlayers?.seriesName || '';
                playerData[k].seriesName = seriesName;
                playerData[k].teamId = scoreCard[m].batTeamDetails?.batTeamId;
                playerData[k].teamName = scoreCard[m].batTeamDetails?.batTeamShortName;
                playerData[k].oppTeamId = scoreCard[m].bowlTeamDetails?.bowlTeamId;
                playerData[k].oppTeamName = scoreCard[m].bowlTeamDetails?.bowlTeamShortName;
               
                let data = await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerData[k].batId },
                  { $push: { matches: playerData[k] } }
                )
              } else {
                playerData[k].matchId = matchId;
                let points = matchPlayers?.teams[scoreCard[m]?.batTeamDetails?.batTeamId]?.players[playerData[k]?.batId]?.points || 0;
                playerData[k].points = points;
                let matchType = matchPlayers?.matchType || '';
                playerData[k].matchType = matchType;
                let seriesId = matchPlayers?.seriesId || 0;
                playerData[k].seriesId = seriesId;
                let seriesName = matchPlayers?.seriesName || '';
                playerData[k].seriesName = seriesName;
                playerData[k].teamId = scoreCard[m].batTeamDetails?.batTeamId;
                playerData[k].teamName = scoreCard[m].batTeamDetails?.batTeamShortName;
                playerData[k].oppTeamId = scoreCard[m].bowlTeamDetails?.bowlTeamId;
                playerData[k].oppTeamName = scoreCard[m].bowlTeamDetails?.bowlTeamShortName;
                let PlayerLastMatch = {
                  teamId: scoreCard[m].batTeamDetails?.batTeamId,
                  teamName: scoreCard[m].batTeamDetails?.batTeamName,
                  playerId: playerData[k].batId,
                  name: playerData[k].batName,
                  matches: playerData[k],
                  matchFormat: matchFormat,
                }
                await model.playersLastMatches.create(PlayerLastMatch);
              }
            }
          }
          if (matchPlayers && matchPlayers?.teams) {
            for (let teamId of Object.keys(matchPlayers?.teams)) {
              let team = matchPlayers.teams[teamId];
              let oppTeamId = 0;
              for (let oppTmId in matchPlayers?.teams) {
                  if (oppTmId != teamId.toString()) { // Convert teamId to string for comparison
                      oppTeamId = +oppTmId;
                      break;
                  }
              }
            
              for (let playerId of Object.keys(team?.players)) {
                let player = team?.players[playerId];
                if (player?.isPlaying == 0) {
                  let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchPlayers.matchFormat, playerId: playerId });
                  if (playersLastMatches) {
                    if (playersLastMatches.matches.length > 9) {
                      await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerId }, { $pop: { matches: -1 } })
                    }
                    player = JSON.parse(JSON.stringify(player));
                    let PlayerData ={
                      "batId": playerId,
                      "batName": player.fullName,
                      "batShortName": player.nickName,
                      "isCaptain": false,
                      "isKeeper": false,
                      "runs": 0,
                      "balls": 0,
                      "dots": 0,
                      "fours": 0,
                      "sixes": 0,
                      "mins": 0,
                      "strikeRate": 0,
                      "outDesc": "",
                      "bowlerId": 0,
                      "fielderId1": 0,
                      "fielderId2": 0,
                      "fielderId3": 0,
                      "ones": 0,
                      "twos": 0,
                      "threes": 0,
                      "fives": 0,
                      "boundaries": 0,
                      "sixers": 0,
                      "wicketCode": "",
                      "isOverseas": false,
                      "inMatchChange": "",
                      "playingXIChange": "",
                      "matchId": matchId,
                      "points": 0,
                      "matchType": matchPlayers?.matchType || '',
                      "seriesId": matchPlayers?.seriesId || 0,
                      "seriesName": matchPlayers?.seriesName || '',
                      "teamId": teamId,
                      "teamName": team?.teamSName,
                      "oppTeamId": oppTeamId,
                      "oppTeamName": matchPlayers.teams[oppTeamId].teamSName
                    }
                   
                    let data = await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerId },
                      { $push: { matches: PlayerData } }
                    )
                  } else {
                    player = JSON.parse(JSON.stringify(player));
                    let PlayerData ={
                      "batId": playerId,
                      "batName": player.fullName,
                      "batShortName": player.nickName,
                      "isCaptain": false,
                      "isKeeper": false,
                      "runs": 0,
                      "balls": 0,
                      "dots": 0,
                      "fours": 0,
                      "sixes": 0,
                      "mins": 0,
                      "strikeRate": 0,
                      "outDesc": "",
                      "bowlerId": 0,
                      "fielderId1": 0,
                      "fielderId2": 0,
                      "fielderId3": 0,
                      "ones": 0,
                      "twos": 0,
                      "threes": 0,
                      "fives": 0,
                      "boundaries": 0,
                      "sixers": 0,
                      "wicketCode": "",
                      "isOverseas": false,
                      "inMatchChange": "",
                      "playingXIChange": "",
                      "matchId": matchId,
                      "points": 0,
                      "matchType": matchPlayers?.matchType || '',
                      "seriesId": matchPlayers?.seriesId || 0,
                      "seriesName": matchPlayers?.seriesName || '',
                      "teamId": teamId,
                      "teamName": team?.teamSName,
                      "oppTeamId": oppTeamId,
                      "oppTeamName": matchPlayers.teams[oppTeamId].teamSName
                    }
                    let PlayerLastMatch = {
                      teamId: teamId,
                      teamName: team?.teamName,
                      playerId: playerId,
                      name: player.fullName,
                      matches: PlayerData,
                      matchFormat: matchFormat,
                    }
                    await model.playersLastMatches.create(PlayerLastMatch);
                  }
                }
              }
            }
          }
        }
      }
      return { status: 'success' };
    } catch (error) {
      console.log('catch error in playersLastMatchesUpdate', error);
      return { status: 'fail' };
    }
  }

  module.matchPlayersMatchStartTime = async (req, res) => {
    try {
      console.log('matchPlayersMatchStartTime api call:');
        let matchPlayers = await model.matchPlayers.find({});
        for (let matchPlayer of matchPlayers) {
          let matchId = matchPlayer?.matchId;
         
          let matchDetail = await model.matchInfo.findOne({ matchId: matchId });
          if(matchDetail && matchDetail?.data.matchInfo){
            let matchStartTimestamp = matchDetail?.data?.matchInfo?.matchStartTimestamp || 0;
            if(matchStartTimestamp > 0){
              await model.matchPlayers.updateOne({ matchId: matchId }, { $set: { matchStartTimestamp: matchStartTimestamp } });
            }
          }
        }
      return res.status(200).send({
        status: "success",
        message: "Players last matches update successfully",
        data: null
      })
    } catch (error) {
      console.log("Catch error in matchPlayersMatchStartTime Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }

  module.matchPlayersWithMatchType = async (req, res) => {
    try {
      console.log('matchPlayersWithMatchType api call:');
        let matchPlayers = await model.matchPlayers.find({});
        for (let matchPlayer of matchPlayers) {
          let matchId = matchPlayer?.matchId;
         
          let matchScoresData = await model.matchScoresData.findOne({'data.matchHeader.matchId':matchId});
          if(matchScoresData && matchScoresData?.data.matchHeader){
            let matchType = matchScoresData?.data?.matchHeader?.matchType || '';
            let seriesId = matchScoresData?.data?.matchHeader?.seriesId || 0;
            let seriesName = matchScoresData?.data?.matchHeader?.seriesName || '';
            await model.matchPlayers.updateOne({ matchId: matchId }, { $set: { matchType: matchType, seriesId: seriesId, seriesName: seriesName } });
          }
        }
      return res.status(200).send({
        status: "success",
        message: "Players matches update successfully",
        data: null
      })
    } catch (error) {
      console.log("Catch error in matchPlayersWithMatchType Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }

  module.playersLastMatchesWithMatchType = async (req, res) => {
    try {
      console.log('playersLastMatchesWithMatchType api call:');
        
          let bulkupdates = [];
          let matchPlayersList = await model.matchPlayers.find({});
          for (let matchPlayers of matchPlayersList) {
            let matchId = matchPlayers?.matchId;
           
              let matchType = matchPlayers?.matchType || '';
              let seriesId = matchPlayers?.seriesId || 0;
              let seriesName = matchPlayers?.seriesName || '';
              bulkupdates.push({
                "updateMany": {
                  "filter": {
                    "matches": { "$exists": true },
                    "matches.matchId": matchId
                  },
                  "update": {
                    "$set": {
                      'matches.$[elem].matchType':matchType,
                      'matches.$[elem].seriesId':seriesId,
                      'matches.$[elem].seriesName':seriesName,
                    }
                  },
                  "arrayFilters": [{ "elem.matchId": matchId }],
                }
              });
          }
          PlayersLastMatches.bulkWrite(bulkupdates).then(async data => {
            try {
              console.log("bulkoperations to be performed for all playersLastMatches", data);
            } catch (error) {
              console.log("Error while updating playersLastMatches", error);
            }
          }).catch(err => {
            console.log("error while bulk updating playersLastMatches collection", err)
          });
      return res.status(200).send({
        status: "success",
        message: "Players matches update successfully",
        data: null
      })
    } catch (error) {
      console.log("Catch error in playersLastMatchesWithMatchType Api", error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }

  return module
};