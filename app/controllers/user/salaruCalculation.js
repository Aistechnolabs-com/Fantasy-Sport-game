const { getBowlingPlayerStats, getBettingPlayerStats } = require("./../../utils/cricketAPI.js");
module.exports = (services, model) => {
  const module = {};

  module.salaryCalculation = async (req, res) => {
    try {
        let matchPlayersInfo = await model.matchPlayers.find({ type: {$in:['upcoming','live']}, $or:[{isCredit:false},{isCredit:{$exists:false}} ]});
        if(matchPlayersInfo.length>0){
          for (let match of matchPlayersInfo) {
            if (match.teams) {
              let isUpdate = false;
              for (let teamId of Object.keys(match.teams)) {
                let team = match.teams[teamId];
                // console.log("🚀 ~ team:", team)
                for (let playerId of Object.keys(team.players)) {
                  let player = team.players[playerId];
                  if (!player.isSupportStaff) {
                    let playersStatistics;
                  
                    if (player.role == "Bowler") {
                      // console.log(player.role)
                      playersStatistics = await getBowlingPlayerStats(playerId);
                
                    } else {
                      // console.log(player.role)
                      playersStatistics = await getBettingPlayerStats(playerId);
                    }
    
                    let matchType = ["Test", "ODI", "T20", "IPL"];
                    let index = matchType.indexOf(match.matchFormat);
              
                    if (playersStatistics) {
                      for (let i = 0; i < playersStatistics.values?.length; i++) {
                        if (index !== -1) {
                          isUpdate = true;
                          if (playersStatistics.headers[1] !== "WPL") {
                            if (playersStatistics.values[i].values[0] === "Average" || playersStatistics.values[i].values[0] === "Avg") {
                              let average = parseFloat(playersStatistics.values[i].values[index]);
                              let credits_points;
                              if (average < 20) {
                                credits_points = 19;
                              } else if (average >= 20 && average < 30) {
                                credits_points = 21;
                              } else if (average >= 30 && average < 40) {
                                credits_points = 22;
                              } else if (average >= 40 && average < 50) {
                                credits_points = 23;
                              }else if (average >= 50 ) {
                                credits_points = 27;
                              }
                            
                              const filter = {
                                matchId: match.matchId,
                                type: "upcoming",
                                [`teams.${team.teamId}.players.${playerId}.id`]: Number(playerId)
                              };
                              // console.log("🚀 ~ module.salaryCalculation= ~ filter:", filter)
                              const updateDoc = {
                                  $set: {
                                      [`teams.${team.teamId}.players.${playerId}.credit_points`]: credits_points,
                                      [`teams.${team.teamId}.players.${playerId}.average`]: average
                                      }
                                      };
                                  // console.log("🚀 ~ module.salaryCalculation= ~ updateDoc:", updateDoc)
                              try {
                                const result = await model.matchPlayers.findOneAndUpdate(filter, updateDoc);
                              } catch (error) {
                                console.error("Error updating document:", error);
                              }
                            }
                          } else {
                            if (playersStatistics.values[i].values[0] === "Average" || playersStatistics.values[i].values[0] === "Avg") {
                              let average = parseFloat(playersStatistics.values[i].values[index]);
                              let credits_points;
                              if (average === 0 || isNaN(average)) {
                                average = 0;
                                credits_points = Math.floor(Math.random() * 6) + 19;
                              }
    
                              const filter = {
                                matchId: match.matchId,
                                type: "upcoming",
                                [`teams.${team.teamId}.players.${playerId}.id`]: Number(playerId)
                              };
                              // console.log("🚀 ~ module.salaryCalculation= ~ filter:", filter)
                              const updateDoc = {
                                  $set: {
                                      [`teams.${team.teamId}.players.${playerId}.credit_points`]: credits_points,
                                      [`teams.${team.teamId}.players.${playerId}.average`]: average
                                      }
                                      };
                                  // console.log("🚀 ~ module.salaryCalculation= ~ updateDoc:", updateDoc)
                              try {
                                const result = await model.matchPlayers.findOneAndUpdate(filter, updateDoc);
                              } catch (error) {
                                console.error("Error updating document:", error);
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
              if(isUpdate){
                await model.matchPlayers.findOneAndUpdate({matchId: match.matchId},{isCredit:true});
              }
            }
          }
        }
      } catch (error) {
        console.log('Catch error in salaryCalculation', error);
        res.status(error?.response?.data?.error?.http_status_code || 400).send({
          status: "error",
          message: "Something went wrong!"
        })
      }
  }
  return module
};