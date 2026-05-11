let moment = require('moment');
const Tesseract = require('tesseract.js');
const admin = require("../../../config/firebaseAdmin.js");
const helper = require("../../../helper/helper.js");
const { getFantasyPointsByCategory } = require('./fantasyPointsCache.js');
const { getBowlingPlayerStats, getBettingPlayerStats, getSingleMatchWithDetails, getMatchScoreCard, getFeaturedMatches, getMatchesList, getSingleMatch, getAssociationPlayerStats, registerWebHook, getFantasyMatchCredits, getLeanbackMatches, getMatchesOvers, getTeamByMatchId, getMatchesCommentaries, getAllFixtures, getTeamByID, fixturewithLineup } = require("./../../utils/cricketAPI.js");
let rankAndPointsUpdateTimer;
module.exports = (io, services, model) => {
  const module = {};

  // module.fantasyPoint = async (req, res) => {
  //   try {
  //     console.log("fantasyPoint called");
  //     let matchData = await model.match.findOne({ type: 'live' });
  //     if (matchData) {
  //       let typeMatches = matchData?.data?.typeMatches || [];
  //       let matchIds = [];
  //       for (let i = 0; i < typeMatches.length; i++) {
  //         let seriesMatches = typeMatches[i]?.seriesMatches;
  //         // console.log('seriesMatches',seriesMatches)
  //         for (let j = 0; j < seriesMatches.length; j++) {
  //           let seriesAdWrapper = seriesMatches[j]?.seriesAdWrapper?.matches;
  //           // console.log('seriesAdWrapper',seriesAdWrapper)
  //           for (let k = 0; k < seriesAdWrapper?.length; k++) {
  //             let matchId = seriesAdWrapper[k]?.matchInfo?.matchId;
  //             let matchInfo = seriesAdWrapper[k]?.matchInfo;
  //             // console.log('matchId',matchId)
  //             if (matchId) {
  //               let date = moment().valueOf();
  //               let startDate = moment(+matchInfo.startDate).subtract(5, 'minutes').valueOf();
  //               // let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
  //               let contestCount = await model.contestParticipants.countDocuments({ match_id: matchId });
  //               if (date >= startDate && !['Complete', 'Delay', 'Rain', 'Stumps'].includes(matchInfo.state) && contestCount > 0) {
  //                 matchIds.push(matchId)
  //               }
  //             }
  //           }
  //         }
  //       }
  //       console.log('matchIds', matchIds);
  //       for (let l = 0; l < matchIds.length; l++) {
  //         let isMatchCompleted = false;
  //         let scoresData = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchIds[l] })
  //         let liveMatchDetails;
  //         if (scoresData) {
  //           if (!scoresData?.data?.isMatchComplete) {
  //             liveMatchDetails = await getMatchScoreCard(matchIds[l]);
  //             if (liveMatchDetails) {
  //               await model.matchScoresData.updateOne({ 'data.matchHeader.matchId': matchIds[l] }, { $set: { data: liveMatchDetails } });
  //             }
  //             if (liveMatchDetails?.isMatchComplete) {
  //               isMatchCompleted = true;
  //             }
  //           }else{
  //             isMatchCompleted = true;
  //           }
  //         } else {
  //           liveMatchDetails = await getMatchScoreCard(matchIds[l]);
  //           if (liveMatchDetails) {
  //             await model.matchScoresData.create({ data: liveMatchDetails });
  //             if (liveMatchDetails?.isMatchComplete) {
  //               isMatchCompleted = true;
  //             }
  //           }
  //         }
  //         console.log('isMatchCompleted', isMatchCompleted);
  //         if (!isMatchCompleted) {
  //           let leanBackMatch = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchIds[l] }, null, { sort: { _id: -1 } });
  //           let matchId = matchIds[l];
  //           let newLeanBackMatch, batTeamId, bowlTeamId, bowlId, batId, catchId;
  //           let isRun = false;
  //           let isWkts = false;
  //           let islbw = false;
  //           let isWideBall = false;
  //           let isCatch = false;
  //           let isRunOut = false;
  //           let isStumping = false;
  //           let batPointObj = {}
  //           let bowlPointObj = {}
  //           let fieldingPointObj = {}
  //           let batPoints = 0;
  //           let bowlPoints = 0;
  //           let fieldingPoints = 0;
  //           let batRuns = 0;
  //           let bowlerEr = 0
  //           let batBalls = 0;
  //           let batStrikeRate = 0;
  //           let bowlOvs = 0;
  //           let duckPlayerPoints = 0;
  //           let duckPlayerball = 0;
  //           let plrstkr = 0;
  //           let playerSr = 0;
  //           let batSixes = 0;
  //           let batFours = 0;
  //           let isOverChange = false;
  //           if (leanBackMatch?.data?.matchHeader && !leanBackMatch.data.matchHeader?.complete) {
  //             let leanbackMatchesData;
  //             let getMatchesCommentarie = await getMatchesCommentaries(matchIds[l]);
  //             if (getMatchesCommentarie && getMatchesCommentarie?.miniscore) {
  //               await model.commentaries.updateOne({ matchId: matchIds[l] }, { $set: { data: getMatchesCommentarie } });
  //               leanbackMatchesData = getMatchesCommentarie?.miniscore
  //               leanbackMatchesData.matchHeader = getMatchesCommentarie?.matchHeader
  //             }
  //             console.log('if leanbackMatchesData?.overs', leanBackMatch?.data?.overs, '==', leanbackMatchesData?.overs, matchIds[l]);
  //             if (leanbackMatchesData && leanbackMatchesData?.overs > 0 && leanbackMatchesData?.overs > leanBackMatch?.data?.overs && leanBackMatch?.data?.inningsId == leanbackMatchesData?.inningsId) {
  //               newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
  //             } else if (leanbackMatchesData?.overs == 0.1 && leanBackMatch?.data?.inningsId != leanbackMatchesData?.inningsId) {
  //               newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
  //             }
  //           } else {
  //             let leanbackMatchesData;
  //             let getMatchesCommentarie = await getMatchesCommentaries(matchIds[l]);
  //             if (getMatchesCommentarie && getMatchesCommentarie?.miniscore) {
  //               await model.commentaries.updateOne({ matchId: matchIds[l] }, { $set: { data: getMatchesCommentarie } });
  //               leanbackMatchesData = getMatchesCommentarie?.miniscore
  //               leanbackMatchesData.matchHeader = getMatchesCommentarie?.matchHeader
  //             }
  //             console.log('else leanbackMatchesData?.overs', leanBackMatch?.data?.overs, '==', leanbackMatchesData?.overs, matchIds[l]);
  //             if (leanBackMatch == undefined && leanbackMatchesData && leanbackMatchesData?.overs > 0) {
  //               newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
  //               await model.contestParticipants.updateMany({ match_id: matchIds[l], isTeamEditable: true }, { isTeamEditable: false })
  //             } else if (leanBackMatch && leanbackMatchesData?.overs > 0 && leanBackMatch?.data?.inningsId != leanbackMatchesData?.inningsId) {
  //               newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
  //             }
  //           }

  //           if (leanBackMatch == undefined && newLeanBackMatch) {
  //             if (liveMatchDetails) {
  //               // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
  //               let matchData = liveMatchDetails?.matchHeader || {};
  //               let scoreCard = liveMatchDetails?.scoreCard || [];
  //               let LiveScoreData = {
  //                 data: { scoreCard, matchData }
  //               };
  //               io.emit('score:scorecard', LiveScoreData)
  //             } else {
  //               let matchData = {}
  //               let scoreCard = []
  //               let LiveScoreData = {
  //                 data: { scoreCard, matchData }
  //               };
  //               io.emit('score:scorecard', LiveScoreData)
  //             }
  //             io.emit('score:live', { data: newLeanBackMatch?.data })
  //             let newBatTeam = newLeanBackMatch?.data?.batTeam;
  //             if (newBatTeam?.teamScore > 0) {
  //               isRun = true;
  //             }
  //             if (newBatTeam?.teamWkts > 0) {
  //               isWkts = true;
  //             }
  //             matchId = newLeanBackMatch?.data?.matchHeader?.matchId;
  //             batTeamId = newBatTeam?.teamId;
  //             bowlTeamId = newLeanBackMatch?.data?.matchHeader?.team1?.id != newBatTeam?.teamId ? newLeanBackMatch?.data?.matchHeader?.team1?.id : newLeanBackMatch?.data?.matchHeader?.team2?.id;
  //             let isFirstBowl = false;
  //             let matchFormat = newLeanBackMatch?.data?.matchHeader?.matchFormat;
  //             console.log('isWkts isRun', isWkts, isRun);
  //             let playersData = await model.matchPlayers.findOne({ matchId: matchId });
  //             if (playersData) {
  //               if (isWkts) {
  //                 let lastWicket = newLeanBackMatch?.data?.lastWicket || '';
  //                 let wicketDetails = lastWicket.split('  ');
  //                 let batsman = wicketDetails[0];
  //                 let wicket = wicketDetails[1];
  //                 let catchDetails = wicket.split(' ');
  //                 let catchman;
  //                 if (catchDetails[0] == 'lbw') {
  //                   islbw = true;
  //                 } else if (catchDetails[0] == 'c') {
  //                   isCatch = true;
  //                   if (catchDetails[2] == 'b') {
  //                     catchman = catchDetails[1]
  //                   } else {
  //                     catchman = `${catchDetails[1]} ${catchDetails[2]}`
  //                   }
  //                 } else if (catchDetails[0] == 'run') {
  //                   isRunOut = true;
  //                   wicket = wicket.split('(');
  //                   wicket = wicket[1].split(')');
  //                   console.log('wicket', wicket[0])
  //                   catchman = wicket[0];
  //                 } else if (catchDetails[0] == 'st') {
  //                   isStumping = true;
  //                   if (catchDetails[2] == 'b') {
  //                     catchman = catchDetails[1]
  //                   } else {
  //                     catchman = `${catchDetails[1]} ${catchDetails[2]}`
  //                   }
  //                 }
  //                 if (catchman) {
  //                   let playerData = [];
  //                   Object.entries(playersData?.teams).forEach(([key, val]) => {
  //                     playerData.push(...Object.values(val.players))
  //                   })
  //                   for (let i = 0; i < playerData.length; i++) {
  //                     if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
  //                       catchId = playerData[i].id
  //                     }
  //                     if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
  //                       batId = playerData[i].id
  //                     }
  //                   }
  //                   // let players = playersData.teams[bowlTeamId].players;
  //                   // Object.entries(players).forEach(([key, val]) => {
  //                   //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
  //                   //     catchId = val.id
  //                   //   }
  //                   // });
  //                   // players = playersData.teams[batTeamId].players;
  //                   // Object.entries(players).forEach(([key, val]) => {
  //                   //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
  //                   //     batId = val.id
  //                   //   }
  //                   // });
  //                   if (catchId) {
  //                     let catchesCount = 0;
  //                     if (isCatch) {
  //                       catchesCount = playersData.teams[bowlTeamId].players[catchId].catchesCount || 0;
  //                       catchesCount += 1;
  //                     }
  //                     // fieldingPoints = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping);
  //                     fieldingPointObj = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping, isCatch);
  //                     fieldingPoints = Number(fieldingPointObj?.fieldingPoints) || 0;
  //                   }
  //                 } else {
  //                   let playerData = [];
  //                   Object.entries(playersData?.teams).forEach(([key, val]) => {
  //                     playerData.push(...Object.values(val.players))
  //                   })
  //                   for (let i = 0; i < playerData.length; i++) {
  //                     if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
  //                       catchId = playerData[i].id
  //                     }
  //                     if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
  //                       batId = playerData[i].id
  //                     }
  //                   }
  //                 }
  //                 let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                 let over = newLeanBackMatch?.data?.overs;
  //                 over = over.toString();
  //                 if (over.split('.')[1] == 6) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
  //                 }
  //                 bowlId = newBowlerStriker.bowlId;
  //                 bowlerEr = newBowlerStriker.bowlEcon;
  //                 bowlOvs = newBowlerStriker.bowlOvs;
  //                 if (over.split('.')[1] == 1) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   bowlerEr = newBowlerStriker.bowlEcon;
  //                   bowlOvs = newBowlerStriker.bowlOvs;
  //                   isFirstBowl = true;
  //                 }
  //                 let oldbowler = {};
  //                 if (newBowlerStriker.bowlName != '' || isFirstBowl) {
  //                   // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPoints = bowlPointObj.bowlPoints
  //                 }
  //                 if (batId) {
  //                   let fantasyPoints = await model.fantasyPoints.findOne({ format: matchFormat });
  //                   let point_system = fantasyPoints?.point_system || [];
  //                   let fantasyPoint;
  //                   if (point_system.length > 0) {
  //                     fantasyPoint = point_system.find((bat) => bat.category == 'Batting');
  //                   }
  //                   fantasyPoint = fantasyPoint?.points_data || [];
  //                   for (let i = 0; i < fantasyPoint.length; i++) {
  //                     if (fantasyPoint[i].points_type == 'Dismissal for Duck') {
  //                       batPoints += Number(fantasyPoint[i].points);
  //                     }
  //                   }
  //                   duckPlayerball = 1;
  //                   let batRuns = 0;
  //                   plrstkr = batRuns * 100 / duckPlayerball;
  //                   if (point_system.length > 0) {
  //                     fantasyPoint = point_system.find((bat) => bat.category == 'Strike Rate');
  //                   }
  //                   fantasyPoint = fantasyPoint?.points_data || [];
  //                   for (let i = 0; i < fantasyPoint.length; i++) {
  //                     let stkr1 = fantasyPoint[i].text.split(' ')[0]
  //                     let stkr2 = fantasyPoint[i].text.split(' ')[5]
  //                     if (plrstkr > +stkr1 && plrstkr < +stkr2) {
  //                       batPoints += +fantasyPoint[i].points;
  //                       playerSr = +fantasyPoint[i].points;
  //                       break;
  //                     }
  //                   }
  //                 }
  //               }
  //               if (isRun) {
  //                 let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
  //                 let OldBatsman = {};
  //                 if (newBatsmanStriker.batRuns == 0) {
  //                   newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
  //                 }
  //                 if (newBatsmanStriker.batRuns == 0) {
  //                   isWideBall = true;
  //                 } else {
  //                   batId = newBatsmanStriker?.batId;
  //                   batBalls = newBatsmanStriker?.batBalls;
  //                   batSixes = newBatsmanStriker?.batSixes;
  //                   batFours = newBatsmanStriker?.batFours;
  //                   // batPoints = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
  //                   batPointObj = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
  //                   batPoints = batPointObj.batPoints
  //                 }
  //               }
  //               if (!isWkts && !isRun) {
  //                 let oldbowler = {};
  //                 let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                 let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
  //                 let over = newLeanBackMatch?.data?.overs;
  //                 over = over.toString();
  //                 if (over.split('.')[1] == 6) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
  //                   newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
  //                 }
  //                 bowlId = newBowlerStriker.bowlId;
  //                 bowlerEr = newBowlerStriker.bowlEcon;
  //                 bowlOvs = newBowlerStriker.bowlOvs;
  //                 batBalls = newBatsmanStriker.batBalls;
  //                 batStrikeRate = newBatsmanStriker.batStrikeRate;
  //                 let isFirstBowl = false;
  //                 if (over.split('.')[1] == 1) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   bowlerEr = newBowlerStriker.bowlEcon;
  //                   bowlOvs = newBowlerStriker.bowlOvs;
  //                   isFirstBowl = true;
  //                 }
  //                 if (newBowlerStriker.bowlName != '' || isFirstBowl) {
  //                   // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPoints = bowlPointObj.bowlPoints
  //                 }
  //               }
  //             }
  //             console.log('if batPoints', batPoints);
  //             console.log('if bowlPoints', bowlPoints);
  //             console.log('if fieldingPoints', fieldingPoints);
  //             console.log('if isWideBall', isWideBall);
  //           } else if (newLeanBackMatch) {
  //             if (liveMatchDetails) {
  //               // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
  //               let matchData = liveMatchDetails?.matchHeader || {};
  //               let scoreCard = liveMatchDetails?.scoreCard || [];
  //               let LiveScoreData = {
  //                 data: { scoreCard, matchData }
  //               };
  //               io.emit('score:scorecard', LiveScoreData)
  //             } else {
  //               let matchData = {}
  //               let scoreCard = []
  //               let LiveScoreData = {
  //                 data: { scoreCard, matchData }
  //               };
  //               io.emit('score:scorecard', LiveScoreData)
  //             }
  //             io.emit('score:live', { data: newLeanBackMatch?.data })
  //             let newBatTeam = newLeanBackMatch?.data?.batTeam;
  //             let oldBatTeam = leanBackMatch?.data?.batTeam;
  //             let matchFormat = newLeanBackMatch?.data?.matchHeader?.matchFormat;
  //             if (newBatTeam?.teamScore > oldBatTeam?.teamScore ) {
  //               isRun = true;
  //             }
  //             if (newBatTeam?.teamWkts > oldBatTeam?.teamWkts) {
  //               isWkts = true;
  //             }
  //             batTeamId = newBatTeam?.teamId;
  //             bowlTeamId = leanBackMatch?.data?.matchHeader?.team1?.id != newBatTeam?.teamId ? leanBackMatch?.data?.matchHeader?.team1?.id : leanBackMatch?.data?.matchHeader?.team2?.id;
  //             let over = newLeanBackMatch?.data?.overs;
  //             over = over.toString();
  //             if (over.split('.')[1] == 6 && ['ODI', 'T20'].includes(matchFormat)) {
  //               isOverChange = true;
  //             }
  //             console.log('isWkts isRun', isWkts, isRun);
  //             let playersData = await model.matchPlayers.findOne({ matchId: matchId });
  //             if (playersData) {
  //               if (isWkts) {
  //                 let lastWicket = newLeanBackMatch?.data?.lastWicket || '';
  //                 let wicketDetails = lastWicket.split('  ');
  //                 console.log('wicketDetails', wicketDetails);
  //                 let batsman = wicketDetails[0];
  //                 let wicket = wicketDetails[1];
  //                 let catchDetails = wicket.split(' ');
  //                 let catchman;
  //                 if (catchDetails[0] == 'lbw') {
  //                   islbw = true;
  //                 } else if (catchDetails[0] == 'c') {
  //                   isCatch = true;
  //                   if (catchDetails[2] == 'b') {
  //                     catchman = catchDetails[1]
  //                   } else {
  //                     catchman = `${catchDetails[1]} ${catchDetails[2]}`
  //                   }
  //                 } else if (catchDetails[0] == 'run') {
  //                   isRunOut = true;
  //                   wicket = wicket.split('(');
  //                   wicket = wicket[1].split(')');
  //                   console.log('wicket', wicket[0])
  //                   catchman = wicket[0];
  //                 } else if (catchDetails[0] == 'st') {
  //                   isStumping = true;
  //                   if (catchDetails[2] == 'b') {
  //                     catchman = catchDetails[1]
  //                   } else {
  //                     catchman = `${catchDetails[1]} ${catchDetails[2]}`
  //                   }
  //                 }
  //                 if (catchman) {
  //                   let playerData = [];
  //                   Object.entries(playersData?.teams).forEach(([key, val]) => {
  //                     playerData.push(...Object.values(val.players))
  //                   })
  //                   for (let i = 0; i < playerData.length; i++) {
  //                     if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
  //                       catchId = playerData[i].id
  //                     }
  //                     if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
  //                       batId = playerData[i].id
  //                     }
  //                   }
  //                   // let players = playersData.teams[bowlTeamId].players;
  //                   // Object.entries(players).forEach(([key, val]) => {
  //                   //   if (val.name == catchman || val.fullName == catchman || val.nickName == catchman ) {
  //                   //     catchId = val.id
  //                   //   }
  //                   // });
  //                   // players = playersData.teams[batTeamId].players;
  //                   // Object.entries(players).forEach(([key, val]) => {
  //                   //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
  //                   //     batId = val.id
  //                   //   }
  //                   // });
  //                   if (catchId) {
  //                     let catchesCount = 0;
  //                     if (isCatch) {
  //                       catchesCount = playersData.teams[bowlTeamId].players[catchId].catchesCount || 0;
  //                       catchesCount += 1;
  //                     }
  //                     // fieldingPoints = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping);
  //                     fieldingPointObj = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping, isCatch);
  //                     fieldingPoints = Number(fieldingPointObj?.fieldingPoints) || 0;
  //                   }
  //                 } else {
  //                   let playerData = [];
  //                   Object.entries(playersData?.teams).forEach(([key, val]) => {
  //                     playerData.push(...Object.values(val.players))
  //                   })
  //                   for (let i = 0; i < playerData.length; i++) {
  //                     if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
  //                       batId = playerData[i].id
  //                     }
  //                   }
  //                 }
  //                 let oldbowler = leanBackMatch?.data?.bowlerStriker;
  //                 let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                 let over = newLeanBackMatch?.data?.overs;
  //                 over = over.toString();
  //                 if (over.split('.')[1] == 6) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                 } else {
  //                   bowlId = oldbowler.bowlId;
  //                 }
  //                 bowlerEr = newBowlerStriker.bowlEcon;
  //                 bowlOvs = newBowlerStriker.bowlOvs;
  //                 let isFirstBowl = false;
  //                 if (over.split('.')[1] == 1) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   bowlerEr = newBowlerStriker.bowlEcon;
  //                   bowlOvs = newBowlerStriker.bowlOvs;
  //                   isFirstBowl = true;
  //                 }
  //                 if ((newBowlerStriker.bowlName == oldbowler.bowlName && !isRunOut) || (isFirstBowl && !isRunOut)) {
  //                   // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPoints = bowlPointObj.bowlPoints
  //                 }
  //                 let OldBatsman = leanBackMatch?.data?.batsmanStriker
  //                 let isStriker = true;
  //                 let isNonplaying = false;
  //                 if (OldBatsman.batName != batsman) {
  //                   OldBatsman = leanBackMatch?.data?.batsmanNonStriker;
  //                   if (OldBatsman.batName != batsman) {
  //                     isNonplaying = true;
  //                   }
  //                   isStriker = false;
  //                 }
  //                 if (batId) {
  //                   let fantasyPoints = await model.fantasyPoints.findOne({ format: matchFormat });
  //                   let point_system = fantasyPoints?.point_system || [];
  //                   let fantasyPoint;
  //                   if (point_system.length > 0) {
  //                     fantasyPoint = point_system.find((bat) => bat.category == 'Batting');
  //                   }
  //                   fantasyPoint = fantasyPoint?.points_data || [];
  //                   if ((OldBatsman.batName == batsman && OldBatsman.batRuns == 0) || OldBatsman.batName != batsman) {
  //                     for (let i = 0; i < fantasyPoint.length; i++) {
  //                       if (fantasyPoint[i].points_type == 'Dismissal for Duck') {
  //                         batPoints += +fantasyPoint[i].points;
  //                         duckPlayerPoints = +fantasyPoint[i].points;
  //                         break;
  //                       }
  //                     }
  //                   }
  //                   let batRuns = 0;
  //                   if (isStriker) {
  //                     duckPlayerball = OldBatsman?.batName == batsman ? (OldBatsman?.batBalls + 1) : 1;
  //                     batRuns = OldBatsman?.batName == batsman ? OldBatsman?.batRuns : 0
  //                   } else if (isNonplaying) {
  //                     duckPlayerball = 0;
  //                     batRuns = 0;
  //                   } else {
  //                     duckPlayerball = OldBatsman?.batBalls;
  //                     batRuns = OldBatsman?.batRuns;
  //                   }
  //                   plrstkr = parseFloat(parseFloat(batRuns * 100 / duckPlayerball).toFixed(2));
  //                   // let plrstkr = OldBatsman?.batStrikeRate;
  //                   if (point_system.length > 0) {
  //                     fantasyPoint = point_system.find((bat) => bat.category == 'Strike Rate');
  //                   }
  //                   fantasyPoint = fantasyPoint?.points_data || [];
  //                   for (let i = 0; i < fantasyPoint.length; i++) {
  //                     let stkr1 = fantasyPoint[i].text.split(' ')[0]
  //                     let stkr2 = fantasyPoint[i].text.split(' ')[5]
  //                     if (plrstkr >= +stkr1 && plrstkr < +stkr2) {
  //                       batPoints += +fantasyPoint[i].points;
  //                       playerSr = +fantasyPoint[i].points;
  //                       break;
  //                     }
  //                   }
  //                 }
  //               }
  //               if (isRun) {
  //                 let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
  //                 let OldBatsman = leanBackMatch?.data?.batsmanStriker;
  //                 if (OldBatsman.batName != newBatsmanStriker?.batName) {
  //                   newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
  //                 }
  //                 if (newBatsmanStriker.batName == OldBatsman.batName && newBatsmanStriker.batRuns == OldBatsman.batRuns) {
  //                   isWideBall = true;
  //                 } else {
  //                   batBalls = newBatsmanStriker?.batBalls;
  //                   batStrikeRate = newBatsmanStriker.batStrikeRate;
  //                   batRuns = newBatsmanStriker.batRuns;
  //                   batSixes = newBatsmanStriker?.batSixes;
  //                   batFours = newBatsmanStriker?.batFours;
  //                   batId = OldBatsman?.batId;
  //                   batPointObj = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
  //                   batPoints = batPointObj.batPoints
  //                 }
  //                 let oldbowler = leanBackMatch?.data?.bowlerStriker;
  //                 let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                 let over = newLeanBackMatch?.data?.overs;
  //                 over = over.toString();
  //                 if (over.split('.')[1] == 6) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                 } else {
  //                   bowlId = oldbowler.bowlId;
  //                 }
  //                 bowlerEr = newBowlerStriker.bowlEcon;
  //                 bowlOvs = newBowlerStriker.bowlOvs;
  //                 let isFirstBowl = false;
  //                 if (over.split('.')[1] == 1) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   bowlerEr = newBowlerStriker.bowlEcon;
  //                   bowlOvs = newBowlerStriker.bowlOvs;
  //                   isFirstBowl = true;
  //                 }
  //                 if (newBowlerStriker.bowlName == oldbowler.bowlName || isFirstBowl) {
  //                   // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPoints = bowlPointObj.bowlPoints
  //                 }
  //               }
  //               if (!isWkts && !isRun) {
  //                 let oldbowler = leanBackMatch?.data?.bowlerStriker;
  //                 let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                 let oldBatsman = leanBackMatch?.data?.batsmanStriker;
  //                 let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
  //                 let over = newLeanBackMatch?.data?.overs;
  //                 over = over.toString();
  //                 if (over.split('.')[1] == 6) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
  //                   newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   batId = newBatsmanStriker.batId;
  //                 } else {
  //                   bowlId = oldbowler.bowlId;
  //                   batId = oldBatsman.batId;
  //                 }
  //                 batBalls = newBatsmanStriker.batBalls;
  //                 batStrikeRate = newBatsmanStriker.batStrikeRate;
  //                 bowlerEr = newBowlerStriker.bowlEcon;
  //                 bowlOvs = newBowlerStriker.bowlOvs;
  //                 let isFirstBowl = false;
  //                 if (over.split('.')[1] == 1) {
  //                   newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
  //                   bowlId = newBowlerStriker.bowlId;
  //                   bowlerEr = newBowlerStriker.bowlEcon;
  //                   bowlOvs = newBowlerStriker.bowlOvs;
  //                   isFirstBowl = true;
  //                 }
  //                 if (newBowlerStriker.bowlName == oldbowler.bowlName || isFirstBowl) {
  //                   // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
  //                   bowlPoints = bowlPointObj.bowlPoints
  //                 }
  //               }
  //             }
  //             console.log('batPoints', batPoints);
  //             console.log('bowlPoints', bowlPoints);
  //             console.log('fieldingPoints', fieldingPoints);
  //             console.log('isWideBall', isWideBall);
  //           }
  //           let matchPlayersData = await model.matchPlayers.findOne({ matchId: matchId });
  //           if (matchPlayersData && batTeamId && batId && !isWkts && !isRun) {
  //             console.log('matchId=============1', matchId);
  //             console.log('batTeamId=============1', batTeamId);
  //             console.log('batId=============1', batId);
  //             console.log('bowlId=============1', bowlId);
  //             console.log('batBalls=============1', batBalls);
  //             console.log('dot ball pointObj=============', batPointObj);
  //             let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
  //             let update = { [ballsFacedkye]: +batBalls };
  //             let srKye = `teams.${batTeamId}.players.${batId}.sr`;
  //             update[srKye] = +batStrikeRate;
  //             let oversBowledkye = `teams.${bowlTeamId}.players.${bowlId}.oversBowled`;
  //             update[oversBowledkye] = +bowlOvs;
  //             let erkye = `teams.${bowlTeamId}.players.${bowlId}.er`;
  //             update[erkye] = +bowlerEr;
  //             console.log('update=============', JSON.stringify(update), null, 2);
  //             await model.matchPlayers.updateOne({ matchId: matchId }, update);
  //           }
  //           if (matchPlayersData && batTeamId && batId && isRun || isWkts) {
  //             console.log('matchId=============1', matchId);
  //             console.log('batTeamId=============1', batTeamId);
  //             console.log('batId=============1', batId);
  //             console.log('batting pointObj=============', batPointObj);
  //             let update = {};
  //             let points;
  //             if (!isWideBall) {
  //               points = matchPlayersData?.teams[batTeamId]?.players[batId]?.points || 0;
  //               points = points + +batPoints;
  //               let kye = `teams.${batTeamId}.players.${batId}.points`;
  //               update[kye] = +points;
  //               let srKye = `teams.${batTeamId}.players.${batId}.sr`;
  //               update[srKye] = +batStrikeRate;
  //             }
  //             if (isWkts) {
  //               console.log('isWkts', isWkts, duckPlayerPoints, duckPlayerball);
  //               if (duckPlayerPoints != 0) {
  //                 let duckkye = `teams.${batTeamId}.players.${batId}.duck`;
  //                 update[duckkye] = 'Yes';
  //                 let duckPointskye = `teams.${batTeamId}.players.${batId}.duckPoints`;
  //                 update[duckPointskye] = +duckPlayerPoints;
  //               }
  //               if (duckPlayerball > 0) {
  //                 let ballsFaced = matchPlayersData?.teams[batTeamId]?.players[batId]?.ballsFaced || 0;
  //                 ballsFaced = ballsFaced + 1;
  //                 let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
  //                 update[ballsFacedkye] = +ballsFaced;
  //                 let srkye = `teams.${batTeamId}.players.${batId}.sr`;
  //                 update[srkye] = +plrstkr;
  //                 let srPointskye = `teams.${batTeamId}.players.${batId}.srPoints`;
  //                 update[srPointskye] = playerSr;
  //               }
  //             }
  //             console.log('isRun isWideBall', isRun, isWideBall);
  //             if (isRun && !isWideBall) {
  //               console.log('if isRun', isRun, isWideBall, Number(batPointObj?.runCount));
  //               if (+batPointObj?.totalRunPoint > 0) {
  //                 // let runsPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsPoints || 0;
  //                 // runsPoints = runsPoints + Number(batPointObj.runCount);
  //                 let runsPointskye = `teams.${batTeamId}.players.${batId}.runsPoints`;
  //                 update[runsPointskye] = +batPointObj.totalRunPoint;
  //                 let runskye = `teams.${batTeamId}.players.${batId}.runs`;
  //                 update[runskye] = batRuns;
  //               }
  //               if (+batPointObj?.totalFourPoint > 0) {
  //                 // let fours = matchPlayersData?.teams[batTeamId]?.players[batId]?.fours || 0;
  //                 // fours = fours + 1;
  //                 let fourskye = `teams.${batTeamId}.players.${batId}.fours`;
  //                 update[fourskye] = batFours;
  //                 // let foursPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.foursPoints || 0;
  //                 // foursPoints = foursPoints + Number(batPointObj.fourPoints)
  //                 let foursPointskye = `teams.${batTeamId}.players.${batId}.foursPoints`;
  //                 update[foursPointskye] = +batPointObj?.totalFourPoint;
  //               }
  //               if (+batPointObj?.totalSixesPoint > 0) {
  //                 // let sixes = matchPlayersData?.teams[batTeamId]?.players[batId]?.sixes || 0;
  //                 // sixes = sixes + 1;
  //                 let sixeskye = `teams.${batTeamId}.players.${batId}.sixes`;
  //                 update[sixeskye] = batSixes;
  //                 // let sixesPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.sixesPoints || 0;
  //                 // sixesPoints = sixesPoints + Number(batPointObj.sixPoints)
  //                 let sixesPointskye = `teams.${batTeamId}.players.${batId}.sixesPoints`;
  //                 update[sixesPointskye] = +batPointObj?.totalSixesPoint;
  //               }
  //               if (+batPointObj?.runBonus > 0) {
  //                 let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
  //                 runsBonusPoints = runsBonusPoints + +batPointObj.runBonus;
  //                 let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
  //                 update[runsBonusPointskye] = runsBonusPoints;
  //               }
  //               if (+batPointObj?.halfBonus > 0) {
  //                 let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
  //                 runsBonusPoints = runsBonusPoints + Number(batPointObj.halfBonus)
  //                 let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
  //                 update[runsBonusPointskye] = runsBonusPoints;
  //               }
  //               if (+batPointObj?.centuryBonus > 0) {
  //                 let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
  //                 runsBonusPoints = runsBonusPoints + +batPointObj.centuryBonus;
  //                 let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
  //                 update[runsBonusPointskye] = runsBonusPoints;
  //               }
  //               if (+batBalls > 0) {
  //                 let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
  //                 update[ballsFacedkye] = +batBalls;
  //               }
  //             }
  //             console.log('update=============', JSON.stringify(update), null, 2);
  //             let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
  //             if (updateMatchBatsmanPlayer && points) {
  //               let matchData = {
  //                 matchId: matchId,
  //                 teamId: batTeamId,
  //                 playerId: batId,
  //                 points: points,
  //                 credit_points: updateMatchBatsmanPlayer?.teams[batTeamId]?.players[batId]?.credit_points || 0,
  //                 average: updateMatchBatsmanPlayer?.teams[batTeamId]?.players[batId]?.average || 0
  //               }
  //               // module.pointsUpdateOnTeamPlayers(matchData);
  //               module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
  //                 console.error('catche error in pointsUpdateOnTeamPlayers:', err)
  //               });
  //             }
  //           }
  //           if (matchPlayersData && bowlTeamId && bowlId && +bowlPoints != 0) {
  //             console.log('matchId=============1', matchId);
  //             console.log('bowlTeamId=============1', bowlTeamId);
  //             console.log('bowlId=============1', bowlId);
  //             console.log('bowler pointObj=============', bowlPointObj);
  //             let update = {};
  //             let points = matchPlayersData?.teams[bowlTeamId]?.players[bowlId]?.points || 0;
  //             points = points + +bowlPoints
  //             let kye = `teams.${bowlTeamId}.players.${bowlId}.points`;
  //             update = { [kye]: +points }
  //             if (bowlPointObj?.wicketPoints > 0) {
  //               let wickets = matchPlayersData?.teams[bowlTeamId]?.players[bowlId]?.wickets || 0;
  //               wickets = wickets + 1;
  //               let wicketskye = `teams.${bowlTeamId}.players.${bowlId}.wickets`;
  //               update[wicketskye] = +wickets
  //               let wicketsPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].wicketsPoints || 0;
  //               wicketsPoints = wicketsPoints + +bowlPointObj?.wicketPoints;
  //               let wicketsPointskye = `teams.${bowlTeamId}.players.${bowlId}.wicketsPoints`;
  //               update[wicketsPointskye] = +wicketsPoints
  //               let wicketBonusskye = `teams.${bowlTeamId}.players.${bowlId}.wicketBonus`;
  //               update[wicketBonusskye] = +wickets
  //             }
  //             if (bowlPointObj?.wicketBonusPoints > 0) {
  //               let wicketBonusPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].wicketBonusPoints || 0;
  //               wicketBonusPoints = wicketBonusPoints + +bowlPointObj?.wicketBonusPoints;
  //               let wicketBonusPointskye = `teams.${bowlTeamId}.players.${bowlId}.wicketBonusPoints`;
  //               update[wicketBonusPointskye] = +wicketBonusPoints
  //             }
  //             if (bowlPointObj?.maidenOverPoints > 0) {
  //               let maidenOver = matchPlayersData.teams[bowlTeamId].players[bowlId].maidenOver || 0;
  //               maidenOver = maidenOver + 1;
  //               let maidenOverkye = `teams.${bowlTeamId}.players.${bowlId}.maidenOver`;
  //               update[maidenOverkye] = +maidenOver;
  //               let maidenOverPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].maidenOverPoints || 0;
  //               maidenOverPoints = maidenOverPoints + +bowlPointObj?.maidenOverPoints;
  //               let maidenOverPointskye = `teams.${bowlTeamId}.players.${bowlId}.maidenOverPoints`;
  //               update[maidenOverPointskye] = +maidenOverPoints
  //             }
  //             if (bowlPointObj?.erPoints != 0) {
  //               let erkye = `teams.${bowlTeamId}.players.${bowlId}.er`;
  //               update[erkye] = +bowlerEr;
  //               let erPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].erPoints || 0;
  //               erPoints = erPoints + +bowlPointObj?.erPoints;
  //               let erPointskye = `teams.${bowlTeamId}.players.${bowlId}.erPoints`;
  //               update[erPointskye] = +erPoints
  //             }
  //             if (+bowlOvs > 0) {
  //               let oversBowledkye = `teams.${bowlTeamId}.players.${bowlId}.oversBowled`;
  //               update[oversBowledkye] = +bowlOvs;
  //             }

  //             console.log('update=============', JSON.stringify(update), null, 2);
  //             let updateBowlerPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
  //             if (updateBowlerPlayers) {
  //               let matchData = {
  //                 matchId: matchId,
  //                 teamId: bowlTeamId,
  //                 playerId: bowlId,
  //                 points: points,
  //                 credit_points: updateBowlerPlayers.teams[bowlTeamId].players[bowlId]?.credit_points || 0,
  //                 average: updateBowlerPlayers.teams[bowlTeamId].players[bowlId]?.average || 0
  //               }
  //               module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
  //                 console.error('catche error in pointsUpdateOnTeamPlayers:', err)
  //               });
  //             }
  //           }
  //           if (matchPlayersData && bowlTeamId && catchId && fieldingPoints > 0) {
  //             console.log('matchId=============1', matchId);
  //             console.log('bowlTeamId=============1', bowlTeamId);
  //             console.log('catchId=============1', catchId);
  //             console.log('fielding pointObj=============', fieldingPointObj);
  //             let update = {};
  //             let points = matchPlayersData.teams[bowlTeamId].players[catchId].points || 0;
  //             points = points + +fieldingPoints
  //             let kyepoint = `teams.${bowlTeamId}.players.${catchId}.points`
  //             update = { [kyepoint]: +points }
  //             if (isCatch && +fieldingPointObj?.catchesPoints > 0) {
  //               let catchesCountKye = `teams.${bowlTeamId}.players.${catchId}.catchesCount`;
  //               update[catchesCountKye] = +fieldingPointObj?.catchesCount
  //               let catchesPointskye = `teams.${bowlTeamId}.players.${catchId}.catchesPoints`;
  //               update[catchesPointskye] = +fieldingPointObj?.catchesPoints
  //             }
  //             if (isRunOut) {
  //               let runOutStumping = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumping || 0;
  //               runOutStumping = runOutStumping + 1
  //               let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
  //               update[runOutStumpingKye] = +runOutStumping
  //               let runOutStumpingPoints = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumpingPoints || 0;
  //               runOutStumpingPoints = runOutStumpingPoints + +fieldingPointObj?.runoutPoint
  //               let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
  //               update[runOutStumpingPointsKye] = +runOutStumpingPoints
  //             }
  //             if (fieldingPointObj?.catchesBonusPoint > 0) {
  //               let catchBonusKye = `teams.${bowlTeamId}.players.${catchId}.catchBonus`;
  //               update[catchBonusKye] = 'Yes';
  //               let catchBonusPoints = matchPlayersData.teams[bowlTeamId].players[catchId].catchBonusPoints || 0;
  //               catchBonusPoints = catchBonusPoints + +fieldingPointObj.catchesBonusPoint
  //               let catchBonusPointsKye = `teams.${bowlTeamId}.players.${catchId}.catchBonusPoints`;
  //               update[catchBonusPointsKye] = +catchBonusPoints
  //             }
  //             if (fieldingPointObj?.stumpingPoint > 0) {
  //               let runOutStumping = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumping || 0;
  //               runOutStumping = runOutStumping + 1
  //               let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
  //               update[runOutStumpingKye] = +runOutStumping
  //               let runOutStumpingPoints = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumpingPoints || 0;
  //               runOutStumpingPoints = runOutStumpingPoints + +fieldingPointObj.stumpingPoint
  //               let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
  //               update[runOutStumpingPointsKye] = +runOutStumpingPoints
  //             }
  //             console.log('update=============', JSON.stringify(update), null, 2);
  //             let updateCatchesPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
  //             if (updateCatchesPlayer) {
  //               let matchData = {
  //                 matchId: matchId,
  //                 teamId: bowlTeamId,
  //                 playerId: catchId,
  //                 points: points,
  //                 credit_points: updateCatchesPlayer.teams[bowlTeamId].players[catchId]?.credit_points || 0,
  //                 average: updateCatchesPlayer.teams[bowlTeamId].players[catchId]?.average || 0
  //               }
  //               // await module.pointsUpdateOnTeamPlayers(matchData);
  //               module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
  //                 console.error('catche error in pointsUpdateOnTeamPlayers:', err)
  //               });
  //             }
  //           }
  //           if(isOverChange){
  //             let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId});
  //             if (isMatch?.data?.scoreCard.length > 0) {
  //               let scoreCards = isMatch?.data.scoreCard;
  //               module.playersPointsReset(matchId, scoreCards, true, false);
  //             }
  //           }
  //         }
  //       }
  //     }
  //   } catch (error) {
  //     console.log("error while fetching Terms of services data", error);
  //   }
  // }

  module.fantasyPoint = async (req, res) => {
    try {
      console.log("fantasyPoint called");
      let matchData = await model.match.findOne({ type: 'live' });
      if (matchData) {
        let typeMatches = matchData?.data?.typeMatches || [];
        let matchIds = [];
        for (let i = 0; i < typeMatches.length; i++) {
          let seriesMatches = typeMatches[i]?.seriesMatches;
          for (let j = 0; j < seriesMatches.length; j++) {
            let seriesAdWrapper = seriesMatches[j]?.seriesAdWrapper?.matches;
            for (let k = 0; k < seriesAdWrapper?.length; k++) {
              let matchId = seriesAdWrapper[k]?.matchInfo?.matchId;
              let matchInfo = seriesAdWrapper[k]?.matchInfo;
              if (matchId) {
                let date = moment().valueOf();
                let startDate = moment(+matchInfo.startDate).subtract(5, 'minutes').valueOf();
                // let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                let contestCount = await model.contestParticipants.countDocuments({ match_id: matchId });
                if (date >= startDate && !['Complete', 'Delay', 'Rain', 'Stumps'].includes(matchInfo.state) && contestCount > 0) {
                  matchIds.push(matchId)
                }
              }
            }
          }
        }
        console.log('matchIds', matchIds);
        for (const matchId of matchIds) {
          let isMatchCompleted = false;
          let scoresData = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId })
          let liveMatchDetails;
          if (scoresData) {
            if (!scoresData?.data?.isMatchComplete) {
              liveMatchDetails = await getMatchScoreCard(matchId);
              if (liveMatchDetails) {
                await model.matchScoresData.updateOne({ 'data.matchHeader.matchId': matchId }, { $set: { data: liveMatchDetails } });
              }
              if (liveMatchDetails?.isMatchComplete) {
                isMatchCompleted = true;
              }
            } else {
              isMatchCompleted = true;
            }
          } else {
            liveMatchDetails = await getMatchScoreCard(matchId);
            if (liveMatchDetails) {
              await model.matchScoresData.create({ data: liveMatchDetails });
              if (liveMatchDetails?.isMatchComplete) {
                isMatchCompleted = true;
              }
            }
          }
          console.log('isMatchCompleted', isMatchCompleted);
          if (!isMatchCompleted) {
            let leanBackMatch = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchId }, null, { sort: { _id: -1 } });
            let newLeanBackMatch, batTeamId, bowlTeamId, bowlId, batId, catchId;
            let isRun = false;
            let isWkts = false;
            let islbw = false;
            let isWideBall = false;
            let isCatch = false;
            let isRunOut = false;
            let isStumping = false;
            let batPointObj = {}
            let bowlPointObj = {}
            let fieldingPointObj = {}
            let batPoints = 0;
            let bowlPoints = 0;
            let fieldingPoints = 0;
            let batRuns = 0;
            let bowlerEr = 0
            let batBalls = 0;
            let batStrikeRate = 0;
            let bowlOvs = 0;
            let duckPlayerPoints = 0;
            let duckPlayerball = 0;
            let plrstkr = 0;
            let playerSr = 0;
            let batSixes = 0;
            let batFours = 0;
            let isOverChange = false;
            if (leanBackMatch?.data?.matchHeader && !leanBackMatch.data.matchHeader?.complete) {
              let leanbackMatchesData;
              let getMatchesCommentarie = await getMatchesCommentaries(matchId);
              if (getMatchesCommentarie && getMatchesCommentarie?.miniscore) {
                await model.commentaries.updateOne({ matchId: matchId }, { $set: { data: getMatchesCommentarie } });
                leanbackMatchesData = getMatchesCommentarie?.miniscore
                leanbackMatchesData.matchHeader = getMatchesCommentarie?.matchHeader
              }
              console.log('if leanbackMatchesData?.overs', leanBackMatch?.data?.overs, '==', leanbackMatchesData?.overs, matchId);
              if (leanbackMatchesData && leanbackMatchesData?.overs > 0 && leanbackMatchesData?.overs > leanBackMatch?.data?.overs && leanBackMatch?.data?.inningsId == leanbackMatchesData?.inningsId) {
                newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
              } else if (leanbackMatchesData?.overs == 0.1 && leanBackMatch?.data?.inningsId != leanbackMatchesData?.inningsId) {
                newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
              }
            } else {
              let leanbackMatchesData;
              let getMatchesCommentarie = await getMatchesCommentaries(matchId);
              if (getMatchesCommentarie && getMatchesCommentarie?.miniscore) {
                await model.commentaries.updateOne({ matchId }, { $set: { data: getMatchesCommentarie } });
                leanbackMatchesData = getMatchesCommentarie?.miniscore
                leanbackMatchesData.matchHeader = getMatchesCommentarie?.matchHeader
              }
              console.log('else leanbackMatchesData?.overs', leanBackMatch?.data?.overs, '==', leanbackMatchesData?.overs, matchId);
              if (leanBackMatch == undefined && leanbackMatchesData && leanbackMatchesData?.overs > 0) {
                newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
                await model.contestParticipants.updateMany({ match_id: matchId, isTeamEditable: true }, { isTeamEditable: false })
              } else if (leanBackMatch && leanbackMatchesData?.overs > 0 && leanBackMatch?.data?.inningsId != leanbackMatchesData?.inningsId) {
                newLeanBackMatch = await model.leanBackMatch.create({ data: leanbackMatchesData });
              }
            }

            if (leanBackMatch == undefined && newLeanBackMatch) {
              if (liveMatchDetails) {
                // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
                let matchData = liveMatchDetails?.matchHeader || {};
                let scoreCard = liveMatchDetails?.scoreCard || [];
                let LiveScoreData = {
                  data: { scoreCard, matchData }
                };
                io.emit('score:scorecard', LiveScoreData)
              } else {
                let matchData = {}
                let scoreCard = []
                let LiveScoreData = {
                  data: { scoreCard, matchData }
                };
                io.emit('score:scorecard', LiveScoreData)
              }
              io.emit('score:live', { data: newLeanBackMatch?.data })
              let newBatTeam = newLeanBackMatch?.data?.batTeam;
              if (newBatTeam?.teamScore > 0) {
                isRun = true;
              }
              if (newBatTeam?.teamWkts > 0) {
                isWkts = true;
              }
              batTeamId = newBatTeam?.teamId;
              bowlTeamId = newLeanBackMatch?.data?.matchHeader?.team1?.id != newBatTeam?.teamId ? newLeanBackMatch?.data?.matchHeader?.team1?.id : newLeanBackMatch?.data?.matchHeader?.team2?.id;
              let isFirstBowl = false;
              let matchFormat = newLeanBackMatch?.data?.matchHeader?.matchFormat;
              console.log('isWkts isRun', isWkts, isRun);
              let playersData = await model.matchPlayers.findOne({ matchId });
              if (playersData) {
                if (isWkts) {
                  let lastWicket = newLeanBackMatch?.data?.lastWicket || '';
                  let wicketDetails = lastWicket.split('  ');
                  let batsman = wicketDetails[0];
                  let wicket = wicketDetails[1];
                  let catchDetails = wicket.split(' ');
                  let catchman;
                  if (catchDetails[0] == 'lbw') {
                    islbw = true;
                  } else if (catchDetails[0] == 'c') {
                    isCatch = true;
                    if (catchDetails[2] == 'b') {
                      catchman = catchDetails[1]
                    } else {
                      catchman = `${catchDetails[1]} ${catchDetails[2]}`
                    }
                  } else if (catchDetails[0] == 'run') {
                    isRunOut = true;
                    wicket = wicket.split('(');
                    wicket = wicket[1].split(')');
                    console.log('wicket', wicket[0])
                    catchman = wicket[0];
                  } else if (catchDetails[0] == 'st') {
                    isStumping = true;
                    if (catchDetails[2] == 'b') {
                      catchman = catchDetails[1]
                    } else {
                      catchman = `${catchDetails[1]} ${catchDetails[2]}`
                    }
                  }
                  if (catchman) {
                    let playerData = [];
                    Object.entries(playersData?.teams).forEach(([key, val]) => {
                      playerData.push(...Object.values(val.players))
                    })
                    for (let i = 0; i < playerData.length; i++) {
                      if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
                        catchId = playerData[i].id
                      }
                      if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
                        batId = playerData[i].id
                      }
                    }
                    // let players = playersData.teams[bowlTeamId].players;
                    // Object.entries(players).forEach(([key, val]) => {
                    //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
                    //     catchId = val.id
                    //   }
                    // });
                    // players = playersData.teams[batTeamId].players;
                    // Object.entries(players).forEach(([key, val]) => {
                    //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
                    //     batId = val.id
                    //   }
                    // });
                    if (catchId) {
                      let catchesCount = 0;
                      if (isCatch) {
                        catchesCount = playersData.teams[bowlTeamId].players[catchId].catchesCount || 0;
                        catchesCount += 1;
                      }
                      // fieldingPoints = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping);
                      fieldingPointObj = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping, isCatch);
                      fieldingPoints = Number(fieldingPointObj?.fieldingPoints) || 0;
                    }
                  } else {
                    let playerData = [];
                    Object.entries(playersData?.teams).forEach(([key, val]) => {
                      playerData.push(...Object.values(val.players))
                    })
                    for (let i = 0; i < playerData.length; i++) {
                      if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
                        catchId = playerData[i].id
                      }
                      if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
                        batId = playerData[i].id
                      }
                    }
                  }
                  let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                  let over = newLeanBackMatch?.data?.overs;
                  over = over.toString();
                  if (over.split('.')[1] == 6) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
                  }
                  bowlId = newBowlerStriker.bowlId;
                  bowlerEr = newBowlerStriker.bowlEcon;
                  bowlOvs = newBowlerStriker.bowlOvs;
                  if (over.split('.')[1] == 1) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                    bowlId = newBowlerStriker.bowlId;
                    bowlerEr = newBowlerStriker.bowlEcon;
                    bowlOvs = newBowlerStriker.bowlOvs;
                    isFirstBowl = true;
                  }
                  let oldbowler = {};
                  if (newBowlerStriker.bowlName != '' || isFirstBowl) {
                    // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPoints = bowlPointObj.bowlPoints
                  }
                  if (batId) {
                    let fantasyPoints = await model.fantasyPoints.findOne({ format: matchFormat });
                    let point_system = fantasyPoints?.point_system || [];
                    let fantasyPoint;
                    if (point_system.length > 0) {
                      fantasyPoint = point_system.find((bat) => bat.category == 'Batting');
                    }
                    fantasyPoint = fantasyPoint?.points_data || [];
                    for (let i = 0; i < fantasyPoint.length; i++) {
                      if (fantasyPoint[i].points_type == 'Dismissal for Duck') {
                        batPoints += Number(fantasyPoint[i].points);
                      }
                    }
                    duckPlayerball = 1;
                    let batRuns = 0;
                    plrstkr = batRuns * 100 / duckPlayerball;
                    if (point_system.length > 0) {
                      fantasyPoint = point_system.find((bat) => bat.category == 'Strike Rate');
                    }
                    fantasyPoint = fantasyPoint?.points_data || [];
                    for (let i = 0; i < fantasyPoint.length; i++) {
                      let stkr1 = fantasyPoint[i].text.split(' ')[0]
                      let stkr2 = fantasyPoint[i].text.split(' ')[5]
                      if (plrstkr > +stkr1 && plrstkr < +stkr2) {
                        batPoints += +fantasyPoint[i].points;
                        playerSr = +fantasyPoint[i].points;
                        break;
                      }
                    }
                  }
                }
                if (isRun) {
                  let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
                  let OldBatsman = {};
                  if (newBatsmanStriker.batRuns == 0) {
                    newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
                  }
                  if (newBatsmanStriker.batRuns == 0) {
                    isWideBall = true;
                  } else {
                    batId = newBatsmanStriker?.batId;
                    batBalls = newBatsmanStriker?.batBalls;
                    batSixes = newBatsmanStriker?.batSixes;
                    batFours = newBatsmanStriker?.batFours;
                    // batPoints = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
                    batPointObj = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
                    batPoints = batPointObj.batPoints
                  }
                }
                if (!isWkts && !isRun) {
                  let oldbowler = {};
                  let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                  let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
                  let over = newLeanBackMatch?.data?.overs;
                  over = over.toString();
                  if (over.split('.')[1] == 6) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
                    newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
                  }
                  bowlId = newBowlerStriker.bowlId;
                  bowlerEr = newBowlerStriker.bowlEcon;
                  bowlOvs = newBowlerStriker.bowlOvs;
                  batBalls = newBatsmanStriker.batBalls;
                  batStrikeRate = newBatsmanStriker.batStrikeRate;
                  let isFirstBowl = false;
                  if (over.split('.')[1] == 1) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                    bowlId = newBowlerStriker.bowlId;
                    bowlerEr = newBowlerStriker.bowlEcon;
                    bowlOvs = newBowlerStriker.bowlOvs;
                    isFirstBowl = true;
                  }
                  if (newBowlerStriker.bowlName != '' || isFirstBowl) {
                    // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPoints = bowlPointObj.bowlPoints
                  }
                }
              }
              console.log('if batPoints', batPoints);
              console.log('if bowlPoints', bowlPoints);
              console.log('if fieldingPoints', fieldingPoints);
              console.log('if isWideBall', isWideBall);
            } else if (newLeanBackMatch) {
              if (liveMatchDetails) {
                // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
                let matchData = liveMatchDetails?.matchHeader || {};
                let scoreCard = liveMatchDetails?.scoreCard || [];
                let LiveScoreData = {
                  data: { scoreCard, matchData }
                };
                io.emit('score:scorecard', LiveScoreData)
              } else {
                let matchData = {}
                let scoreCard = []
                let LiveScoreData = {
                  data: { scoreCard, matchData }
                };
                io.emit('score:scorecard', LiveScoreData)
              }
              io.emit('score:live', { data: newLeanBackMatch?.data })
              let newBatTeam = newLeanBackMatch?.data?.batTeam;
              let oldBatTeam = leanBackMatch?.data?.batTeam;
              let matchFormat = newLeanBackMatch?.data?.matchHeader?.matchFormat;
              if (newBatTeam?.teamScore > oldBatTeam?.teamScore) {
                isRun = true;
              }
              if (newBatTeam?.teamWkts > oldBatTeam?.teamWkts) {
                isWkts = true;
              }
              batTeamId = newBatTeam?.teamId;
              bowlTeamId = leanBackMatch?.data?.matchHeader?.team1?.id != newBatTeam?.teamId ? leanBackMatch?.data?.matchHeader?.team1?.id : leanBackMatch?.data?.matchHeader?.team2?.id;
              let over = newLeanBackMatch?.data?.overs;
              over = over.toString();
              if (over.split('.')[1] == 6 && ['ODI', 'T20'].includes(matchFormat)) {
                isOverChange = true;
              }
              console.log('isWkts isRun', isWkts, isRun);
              let playersData = await model.matchPlayers.findOne({ matchId });
              if (playersData) {
                if (isWkts) {
                  let lastWicket = newLeanBackMatch?.data?.lastWicket || '';
                  let wicketDetails = lastWicket.split('  ');
                  console.log('wicketDetails', wicketDetails);
                  let batsman = wicketDetails[0];
                  let wicket = wicketDetails[1];
                  let catchDetails = wicket.split(' ');
                  let catchman;
                  if (catchDetails[0] == 'lbw') {
                    islbw = true;
                  } else if (catchDetails[0] == 'c') {
                    isCatch = true;
                    if (catchDetails[2] == 'b') {
                      catchman = catchDetails[1]
                    } else {
                      catchman = `${catchDetails[1]} ${catchDetails[2]}`
                    }
                  } else if (catchDetails[0] == 'run') {
                    isRunOut = true;
                    wicket = wicket.split('(');
                    wicket = wicket[1].split(')');
                    console.log('wicket', wicket[0])
                    catchman = wicket[0];
                  } else if (catchDetails[0] == 'st') {
                    isStumping = true;
                    if (catchDetails[2] == 'b') {
                      catchman = catchDetails[1]
                    } else {
                      catchman = `${catchDetails[1]} ${catchDetails[2]}`
                    }
                  }
                  if (catchman) {
                    let playerData = [];
                    Object.entries(playersData?.teams).forEach(([key, val]) => {
                      playerData.push(...Object.values(val.players))
                    })
                    for (let i = 0; i < playerData.length; i++) {
                      if (playerData[i].name == catchman || playerData[i].fullName == catchman || playerData[i].nickName == catchman) {
                        catchId = playerData[i].id
                      }
                      if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
                        batId = playerData[i].id
                      }
                    }
                    // let players = playersData.teams[bowlTeamId].players;
                    // Object.entries(players).forEach(([key, val]) => {
                    //   if (val.name == catchman || val.fullName == catchman || val.nickName == catchman ) {
                    //     catchId = val.id
                    //   }
                    // });
                    // players = playersData.teams[batTeamId].players;
                    // Object.entries(players).forEach(([key, val]) => {
                    //   if (val.name == batsman || val.fullName == batsman || val.nickName == batsman ) {
                    //     batId = val.id
                    //   }
                    // });
                    if (catchId) {
                      let catchesCount = 0;
                      if (isCatch) {
                        catchesCount = playersData.teams[bowlTeamId].players[catchId].catchesCount || 0;
                        catchesCount += 1;
                      }
                      // fieldingPoints = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping);
                      fieldingPointObj = await module.fieldingPointSystem(matchFormat, catchesCount, isRunOut, isStumping, isCatch);
                      fieldingPoints = Number(fieldingPointObj?.fieldingPoints) || 0;
                    }
                  } else {
                    let playerData = [];
                    Object.entries(playersData?.teams).forEach(([key, val]) => {
                      playerData.push(...Object.values(val.players))
                    })
                    for (let i = 0; i < playerData.length; i++) {
                      if (playerData[i].name == batsman || playerData[i].fullName == batsman || playerData[i].nickName == batsman) {
                        batId = playerData[i].id
                      }
                    }
                  }
                  let oldbowler = leanBackMatch?.data?.bowlerStriker;
                  let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                  let over = newLeanBackMatch?.data?.overs;
                  over = over.toString();
                  if (over.split('.')[1] == 6) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
                    bowlId = newBowlerStriker.bowlId;
                  } else {
                    bowlId = oldbowler.bowlId;
                  }
                  bowlerEr = newBowlerStriker.bowlEcon;
                  bowlOvs = newBowlerStriker.bowlOvs;
                  let isFirstBowl = false;
                  if (over.split('.')[1] == 1) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                    bowlId = newBowlerStriker.bowlId;
                    bowlerEr = newBowlerStriker.bowlEcon;
                    bowlOvs = newBowlerStriker.bowlOvs;
                    isFirstBowl = true;
                  }
                  if ((newBowlerStriker.bowlName == oldbowler.bowlName && !isRunOut) || (isFirstBowl && !isRunOut)) {
                    // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPoints = bowlPointObj.bowlPoints
                  }
                  let OldBatsman = leanBackMatch?.data?.batsmanStriker
                  let isStriker = true;
                  let isNonplaying = false;
                  if (OldBatsman.batName != batsman) {
                    OldBatsman = leanBackMatch?.data?.batsmanNonStriker;
                    if (OldBatsman.batName != batsman) {
                      isNonplaying = true;
                    }
                    isStriker = false;
                  }
                  if (batId) {
                    let fantasyPoints = await model.fantasyPoints.findOne({ format: matchFormat });
                    let point_system = fantasyPoints?.point_system || [];
                    let fantasyPoint;
                    if (point_system.length > 0) {
                      fantasyPoint = point_system.find((bat) => bat.category == 'Batting');
                    }
                    fantasyPoint = fantasyPoint?.points_data || [];
                    if ((OldBatsman.batName == batsman && OldBatsman.batRuns == 0) || OldBatsman.batName != batsman) {
                      for (let i = 0; i < fantasyPoint.length; i++) {
                        if (fantasyPoint[i].points_type == 'Dismissal for Duck') {
                          batPoints += +fantasyPoint[i].points;
                          duckPlayerPoints = +fantasyPoint[i].points;
                          break;
                        }
                      }
                    }
                    let batRuns = 0;
                    if (isStriker) {
                      duckPlayerball = OldBatsman?.batName == batsman ? (OldBatsman?.batBalls + 1) : 1;
                      batRuns = OldBatsman?.batName == batsman ? OldBatsman?.batRuns : 0
                    } else if (isNonplaying) {
                      duckPlayerball = 0;
                      batRuns = 0;
                    } else {
                      duckPlayerball = OldBatsman?.batBalls;
                      batRuns = OldBatsman?.batRuns;
                    }
                    plrstkr = parseFloat(parseFloat(batRuns * 100 / duckPlayerball).toFixed(2));
                    // let plrstkr = OldBatsman?.batStrikeRate;
                    if (point_system.length > 0) {
                      fantasyPoint = point_system.find((bat) => bat.category == 'Strike Rate');
                    }
                    fantasyPoint = fantasyPoint?.points_data || [];
                    for (let i = 0; i < fantasyPoint.length; i++) {
                      let stkr1 = fantasyPoint[i].text.split(' ')[0]
                      let stkr2 = fantasyPoint[i].text.split(' ')[5]
                      if (plrstkr >= +stkr1 && plrstkr < +stkr2) {
                        batPoints += +fantasyPoint[i].points;
                        playerSr = +fantasyPoint[i].points;
                        break;
                      }
                    }
                  }
                }
                if (isRun) {
                  let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
                  let OldBatsman = leanBackMatch?.data?.batsmanStriker;
                  if (OldBatsman.batName != newBatsmanStriker?.batName) {
                    newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
                  }
                  if (newBatsmanStriker.batName == OldBatsman.batName && newBatsmanStriker.batRuns == OldBatsman.batRuns) {
                    isWideBall = true;
                  } else {
                    batBalls = newBatsmanStriker?.batBalls;
                    batStrikeRate = newBatsmanStriker.batStrikeRate;
                    batRuns = newBatsmanStriker.batRuns;
                    batSixes = newBatsmanStriker?.batSixes;
                    batFours = newBatsmanStriker?.batFours;
                    batId = OldBatsman?.batId;
                    batPointObj = await module.battingPointSystem(matchFormat, newBatsmanStriker, OldBatsman);
                    batPoints = batPointObj.batPoints
                  }
                  let oldbowler = leanBackMatch?.data?.bowlerStriker;
                  let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                  let over = newLeanBackMatch?.data?.overs;
                  over = over.toString();
                  if (over.split('.')[1] == 6) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
                    bowlId = newBowlerStriker.bowlId;
                  } else {
                    bowlId = oldbowler.bowlId;
                  }
                  bowlerEr = newBowlerStriker.bowlEcon;
                  bowlOvs = newBowlerStriker.bowlOvs;
                  let isFirstBowl = false;
                  if (over.split('.')[1] == 1) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                    bowlId = newBowlerStriker.bowlId;
                    bowlerEr = newBowlerStriker.bowlEcon;
                    bowlOvs = newBowlerStriker.bowlOvs;
                    isFirstBowl = true;
                  }
                  if (newBowlerStriker.bowlName == oldbowler.bowlName || isFirstBowl) {
                    // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPoints = bowlPointObj.bowlPoints
                  }
                }
                if (!isWkts && !isRun) {
                  let oldbowler = leanBackMatch?.data?.bowlerStriker;
                  let newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                  let oldBatsman = leanBackMatch?.data?.batsmanStriker;
                  let newBatsmanStriker = newLeanBackMatch?.data?.batsmanStriker;
                  let over = newLeanBackMatch?.data?.overs;
                  over = over.toString();
                  if (over.split('.')[1] == 6) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerNonStriker;
                    newBatsmanStriker = newLeanBackMatch?.data?.batsmanNonStriker;
                    bowlId = newBowlerStriker.bowlId;
                    batId = newBatsmanStriker.batId;
                  } else {
                    bowlId = oldbowler.bowlId;
                    batId = oldBatsman.batId;
                  }
                  batBalls = newBatsmanStriker.batBalls;
                  batStrikeRate = newBatsmanStriker.batStrikeRate;
                  bowlerEr = newBowlerStriker.bowlEcon;
                  bowlOvs = newBowlerStriker.bowlOvs;
                  let isFirstBowl = false;
                  if (over.split('.')[1] == 1) {
                    newBowlerStriker = newLeanBackMatch?.data?.bowlerStriker;
                    bowlId = newBowlerStriker.bowlId;
                    bowlerEr = newBowlerStriker.bowlEcon;
                    bowlOvs = newBowlerStriker.bowlOvs;
                    isFirstBowl = true;
                  }
                  if (newBowlerStriker.bowlName == oldbowler.bowlName || isFirstBowl) {
                    // bowlPoints = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPointObj = await module.bowlingPointSystem(matchFormat, newBowlerStriker, oldbowler, isFirstBowl, isWkts);
                    bowlPoints = bowlPointObj.bowlPoints
                  }
                }
              }
              console.log('batPoints', batPoints);
              console.log('bowlPoints', bowlPoints);
              console.log('fieldingPoints', fieldingPoints);
              console.log('isWideBall', isWideBall);
            }
            let matchPlayersData = await model.matchPlayers.findOne({ matchId: matchId });
            if (matchPlayersData && batTeamId && batId && !isWkts && !isRun) {
              console.log('matchId=============1', matchId);
              console.log('batTeamId=============1', batTeamId);
              console.log('batId=============1', batId);
              console.log('bowlId=============1', bowlId);
              console.log('batBalls=============1', batBalls);
              console.log('dot ball pointObj=============', batPointObj);
              let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
              let update = { [ballsFacedkye]: +batBalls };
              let srKye = `teams.${batTeamId}.players.${batId}.sr`;
              update[srKye] = +batStrikeRate;
              let oversBowledkye = `teams.${bowlTeamId}.players.${bowlId}.oversBowled`;
              update[oversBowledkye] = +bowlOvs;
              let erkye = `teams.${bowlTeamId}.players.${bowlId}.er`;
              update[erkye] = +bowlerEr;
              console.log('update=============', JSON.stringify(update), null, 2);
              await model.matchPlayers.updateOne({ matchId: matchId }, update);
            }
            if (matchPlayersData && batTeamId && batId && isRun || isWkts) {
              console.log('matchId=============1', matchId);
              console.log('batTeamId=============1', batTeamId);
              console.log('batId=============1', batId);
              console.log('batting pointObj=============', batPointObj);
              let update = {};
              let points;
              if (!isWideBall) {
                points = matchPlayersData?.teams[batTeamId]?.players[batId]?.points || 0;
                points = points + +batPoints;
                let kye = `teams.${batTeamId}.players.${batId}.points`;
                update[kye] = +points;
                let srKye = `teams.${batTeamId}.players.${batId}.sr`;
                update[srKye] = +batStrikeRate;
              }
              if (isWkts) {
                console.log('isWkts', isWkts, duckPlayerPoints, duckPlayerball);
                if (duckPlayerPoints != 0) {
                  let duckkye = `teams.${batTeamId}.players.${batId}.duck`;
                  update[duckkye] = 'Yes';
                  let duckPointskye = `teams.${batTeamId}.players.${batId}.duckPoints`;
                  update[duckPointskye] = +duckPlayerPoints;
                }
                if (duckPlayerball > 0) {
                  let ballsFaced = matchPlayersData?.teams[batTeamId]?.players[batId]?.ballsFaced || 0;
                  ballsFaced = ballsFaced + 1;
                  let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
                  update[ballsFacedkye] = +ballsFaced;
                  let srkye = `teams.${batTeamId}.players.${batId}.sr`;
                  update[srkye] = +plrstkr;
                  let srPointskye = `teams.${batTeamId}.players.${batId}.srPoints`;
                  update[srPointskye] = playerSr;
                }
              }
              console.log('isRun isWideBall', isRun, isWideBall);
              if (isRun && !isWideBall) {
                console.log('if isRun', isRun, isWideBall, Number(batPointObj?.runCount));
                if (+batPointObj?.totalRunPoint > 0) {
                  // let runsPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsPoints || 0;
                  // runsPoints = runsPoints + Number(batPointObj.runCount);
                  let runsPointskye = `teams.${batTeamId}.players.${batId}.runsPoints`;
                  update[runsPointskye] = +batPointObj.totalRunPoint;
                  let runskye = `teams.${batTeamId}.players.${batId}.runs`;
                  update[runskye] = batRuns;
                }
                if (+batPointObj?.totalFourPoint > 0) {
                  // let fours = matchPlayersData?.teams[batTeamId]?.players[batId]?.fours || 0;
                  // fours = fours + 1;
                  let fourskye = `teams.${batTeamId}.players.${batId}.fours`;
                  update[fourskye] = batFours;
                  // let foursPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.foursPoints || 0;
                  // foursPoints = foursPoints + Number(batPointObj.fourPoints)
                  let foursPointskye = `teams.${batTeamId}.players.${batId}.foursPoints`;
                  update[foursPointskye] = +batPointObj?.totalFourPoint;
                }
                if (+batPointObj?.totalSixesPoint > 0) {
                  // let sixes = matchPlayersData?.teams[batTeamId]?.players[batId]?.sixes || 0;
                  // sixes = sixes + 1;
                  let sixeskye = `teams.${batTeamId}.players.${batId}.sixes`;
                  update[sixeskye] = batSixes;
                  // let sixesPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.sixesPoints || 0;
                  // sixesPoints = sixesPoints + Number(batPointObj.sixPoints)
                  let sixesPointskye = `teams.${batTeamId}.players.${batId}.sixesPoints`;
                  update[sixesPointskye] = +batPointObj?.totalSixesPoint;
                }
                if (+batPointObj?.runBonus > 0) {
                  let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
                  runsBonusPoints = runsBonusPoints + +batPointObj.runBonus;
                  let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
                  update[runsBonusPointskye] = runsBonusPoints;
                }
                if (+batPointObj?.halfBonus > 0) {
                  let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
                  runsBonusPoints = runsBonusPoints + Number(batPointObj.halfBonus)
                  let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
                  update[runsBonusPointskye] = runsBonusPoints;
                }
                if (+batPointObj?.centuryBonus > 0) {
                  let runsBonusPoints = matchPlayersData?.teams[batTeamId]?.players[batId]?.runsBonusPoints || 0;
                  runsBonusPoints = runsBonusPoints + +batPointObj.centuryBonus;
                  let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
                  update[runsBonusPointskye] = runsBonusPoints;
                }
                if (+batBalls > 0) {
                  let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
                  update[ballsFacedkye] = +batBalls;
                }
              }
              console.log('update=============', JSON.stringify(update), null, 2);
              let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
              if (updateMatchBatsmanPlayer && points) {
                let matchData = {
                  matchId: matchId,
                  teamId: batTeamId,
                  playerId: batId,
                  points: points,
                  credit_points: updateMatchBatsmanPlayer?.teams[batTeamId]?.players[batId]?.credit_points || 0,
                  average: updateMatchBatsmanPlayer?.teams[batTeamId]?.players[batId]?.average || 0
                }
                // module.pointsUpdateOnTeamPlayers(matchData);
                module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                  console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                });
              }
            }
            if (matchPlayersData && bowlTeamId && bowlId && +bowlPoints != 0) {
              console.log('matchId=============1', matchId);
              console.log('bowlTeamId=============1', bowlTeamId);
              console.log('bowlId=============1', bowlId);
              console.log('bowler pointObj=============', bowlPointObj);
              let update = {};
              let points = matchPlayersData?.teams[bowlTeamId]?.players[bowlId]?.points || 0;
              points = points + +bowlPoints
              let kye = `teams.${bowlTeamId}.players.${bowlId}.points`;
              update = { [kye]: +points }
              if (bowlPointObj?.wicketPoints > 0) {
                let wickets = matchPlayersData?.teams[bowlTeamId]?.players[bowlId]?.wickets || 0;
                wickets = wickets + 1;
                let wicketskye = `teams.${bowlTeamId}.players.${bowlId}.wickets`;
                update[wicketskye] = +wickets
                let wicketsPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].wicketsPoints || 0;
                wicketsPoints = wicketsPoints + +bowlPointObj?.wicketPoints;
                let wicketsPointskye = `teams.${bowlTeamId}.players.${bowlId}.wicketsPoints`;
                update[wicketsPointskye] = +wicketsPoints
                let wicketBonusskye = `teams.${bowlTeamId}.players.${bowlId}.wicketBonus`;
                update[wicketBonusskye] = +wickets
              }
              if (bowlPointObj?.wicketBonusPoints > 0) {
                let wicketBonusPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].wicketBonusPoints || 0;
                wicketBonusPoints = wicketBonusPoints + +bowlPointObj?.wicketBonusPoints;
                let wicketBonusPointskye = `teams.${bowlTeamId}.players.${bowlId}.wicketBonusPoints`;
                update[wicketBonusPointskye] = +wicketBonusPoints
              }
              if (bowlPointObj?.maidenOverPoints > 0) {
                let maidenOver = matchPlayersData.teams[bowlTeamId].players[bowlId].maidenOver || 0;
                maidenOver = maidenOver + 1;
                let maidenOverkye = `teams.${bowlTeamId}.players.${bowlId}.maidenOver`;
                update[maidenOverkye] = +maidenOver;
                let maidenOverPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].maidenOverPoints || 0;
                maidenOverPoints = maidenOverPoints + +bowlPointObj?.maidenOverPoints;
                let maidenOverPointskye = `teams.${bowlTeamId}.players.${bowlId}.maidenOverPoints`;
                update[maidenOverPointskye] = +maidenOverPoints
              }
              if (bowlPointObj?.erPoints != 0) {
                let erkye = `teams.${bowlTeamId}.players.${bowlId}.er`;
                update[erkye] = +bowlerEr;
                let erPoints = matchPlayersData.teams[bowlTeamId].players[bowlId].erPoints || 0;
                erPoints = erPoints + +bowlPointObj?.erPoints;
                let erPointskye = `teams.${bowlTeamId}.players.${bowlId}.erPoints`;
                update[erPointskye] = +erPoints
              }
              if (+bowlOvs > 0) {
                let oversBowledkye = `teams.${bowlTeamId}.players.${bowlId}.oversBowled`;
                update[oversBowledkye] = +bowlOvs;
              }

              console.log('update=============', JSON.stringify(update), null, 2);
              let updateBowlerPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
              if (updateBowlerPlayers) {
                let matchData = {
                  matchId: matchId,
                  teamId: bowlTeamId,
                  playerId: bowlId,
                  points: points,
                  credit_points: updateBowlerPlayers.teams[bowlTeamId].players[bowlId]?.credit_points || 0,
                  average: updateBowlerPlayers.teams[bowlTeamId].players[bowlId]?.average || 0
                }
                module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                  console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                });
              }
            }
            if (matchPlayersData && bowlTeamId && catchId && fieldingPoints > 0) {
              console.log('matchId=============1', matchId);
              console.log('bowlTeamId=============1', bowlTeamId);
              console.log('catchId=============1', catchId);
              console.log('fielding pointObj=============', fieldingPointObj);
              let update = {};
              let points = matchPlayersData.teams[bowlTeamId].players[catchId].points || 0;
              points = points + +fieldingPoints
              let kyepoint = `teams.${bowlTeamId}.players.${catchId}.points`
              update = { [kyepoint]: +points }
              if (isCatch && +fieldingPointObj?.catchesPoints > 0) {
                let catchesCountKye = `teams.${bowlTeamId}.players.${catchId}.catchesCount`;
                update[catchesCountKye] = +fieldingPointObj?.catchesCount
                let catchesPointskye = `teams.${bowlTeamId}.players.${catchId}.catchesPoints`;
                update[catchesPointskye] = +fieldingPointObj?.catchesPoints
              }
              if (isRunOut) {
                let runOutStumping = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumping || 0;
                runOutStumping = runOutStumping + 1
                let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
                update[runOutStumpingKye] = +runOutStumping
                let runOutStumpingPoints = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumpingPoints || 0;
                runOutStumpingPoints = runOutStumpingPoints + +fieldingPointObj?.runoutPoint
                let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
                update[runOutStumpingPointsKye] = +runOutStumpingPoints
              }
              if (fieldingPointObj?.catchesBonusPoint > 0) {
                let catchBonusKye = `teams.${bowlTeamId}.players.${catchId}.catchBonus`;
                update[catchBonusKye] = 'Yes';
                let catchBonusPoints = matchPlayersData.teams[bowlTeamId].players[catchId].catchBonusPoints || 0;
                catchBonusPoints = catchBonusPoints + +fieldingPointObj.catchesBonusPoint
                let catchBonusPointsKye = `teams.${bowlTeamId}.players.${catchId}.catchBonusPoints`;
                update[catchBonusPointsKye] = +catchBonusPoints
              }
              if (fieldingPointObj?.stumpingPoint > 0) {
                let runOutStumping = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumping || 0;
                runOutStumping = runOutStumping + 1
                let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
                update[runOutStumpingKye] = +runOutStumping
                let runOutStumpingPoints = matchPlayersData.teams[bowlTeamId].players[catchId].runOutStumpingPoints || 0;
                runOutStumpingPoints = runOutStumpingPoints + +fieldingPointObj.stumpingPoint
                let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
                update[runOutStumpingPointsKye] = +runOutStumpingPoints
              }
              console.log('update=============', JSON.stringify(update), null, 2);
              let updateCatchesPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update, { new: true });
              if (updateCatchesPlayer) {
                let matchData = {
                  matchId: matchId,
                  teamId: bowlTeamId,
                  playerId: catchId,
                  points: points,
                  credit_points: updateCatchesPlayer.teams[bowlTeamId].players[catchId]?.credit_points || 0,
                  average: updateCatchesPlayer.teams[bowlTeamId].players[catchId]?.average || 0
                }
                // await module.pointsUpdateOnTeamPlayers(matchData);
                module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                  console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                });
              }
            }
            if (isOverChange) {
              console.log('isOverChange', isOverChange);
              setTimeout(async () => {
                let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId });
                if (isMatch?.data?.scoreCard.length > 0) {
                  let scoreCards = isMatch?.data.scoreCard;
                  module.playersPointsReset(matchId, scoreCards, true, false);
                }
              }, 5000);
            }
          }
        }
      }
    } catch (error) {
      console.log("error while fetching Terms of services data", error);
    }
  }

  module.PlayingXIUpdate = async (req, res) => {
    try {
      console.log("PlayingXIUpdate called");
      let type = 'live';
      let matchData = await model.match.findOne({ type: type });
      if (matchData) {
        let typeMatches = matchData?.data?.typeMatches || [];
        for (let i = 0; i < typeMatches.length; i++) {
          // let isInternational = false;
          // if (!['domestic','Domestic'].includes(typeMatches[i]?.matchType)) {
          //   isInternational = true;
          // }
          let seriesMatches = typeMatches[i]?.seriesMatches;
          let matchType = typeMatches[i]?.matchType;
          // console.log('seriesMatches',seriesMatches)
          for (let j = 0; j < seriesMatches.length; j++) {
            let seriesAdWrapper = seriesMatches[j]?.seriesAdWrapper?.matches;
            let seriesId = seriesMatches[j]?.seriesAdWrapper?.seriesId;
            let seriesName = seriesMatches[j]?.seriesAdWrapper?.seriesName;
            // console.log('seriesAdWrapper',seriesAdWrapper)
            for (let k = 0; k < seriesAdWrapper?.length; k++) {
              let matchId = seriesAdWrapper[k]?.matchInfo?.matchId;
              let matchFormat = seriesAdWrapper[k]?.matchInfo?.matchFormat;
              matchFormat = matchFormat == 'TEST' ? 'Test' : matchFormat;
              // console.log('matchId',matchId)
              if (matchId) {
                let startDate = seriesAdWrapper[k]?.matchInfo?.startDate;
                let scoresData = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId })
                if (scoresData) {
                  if (!scoresData?.data?.isMatchComplete) {
                    let liveMatchDetails = await getMatchScoreCard(matchId);
                    if (liveMatchDetails) {
                      await model.matchScoresData.updateOne({ 'data.matchHeader.matchId': matchId }, { $set: { data: liveMatchDetails } });
                    }
                  }
                } else {
                  let liveMatchDetails = await getMatchScoreCard(matchId);
                  if (liveMatchDetails) {
                    await model.matchScoresData.create({ data: liveMatchDetails });
                  }
                }
                let tossData = {};
                let playerStatus = false;
                let matchDetail = await model.matchInfo.findOne({ matchId: matchId })
                if (matchDetail) {
                  if (matchDetail?.data?.matchInfo?.tossResults) {
                    if (Object.keys(matchDetail?.data?.matchInfo?.tossResults).length <= 2) {
                      const MatchInfoData = await getSingleMatchWithDetails(matchId);
                      if (MatchInfoData) {
                        let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                        if (contestCount > 0) {
                          await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                        }
                        await model.matchInfo.updateOne({ matchId: matchId }, { $set: { data: MatchInfoData } });
                        if (Object.keys(MatchInfoData?.matchInfo?.tossResults).length > 2 && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                          tossData = {
                            tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                            decision: MatchInfoData?.matchInfo?.tossResults?.decision
                          };
                          playerStatus = true;
                        }
                      }
                    } else if (Object.keys(matchDetail?.data?.matchInfo?.tossResults).length > 2 && matchDetail?.data?.matchInfo?.tossResults?.decision != '') {

                      tossData = {
                        tossWinnerId: matchDetail?.data?.matchInfo?.tossResults?.tossWinnerId,
                        decision: matchDetail?.data?.matchInfo?.tossResults?.decision
                      };
                      playerStatus = true;
                    }
                  } else {
                    const MatchInfoData = await getSingleMatchWithDetails(matchId);
                    if (MatchInfoData) {
                      let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                      if (contestCount > 0) {
                        await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                      }
                      await model.matchInfo.updateOne({ matchId: matchId }, { $set: { data: MatchInfoData } });
                      if (MatchInfoData?.matchInfo?.tossResults && Object.keys(MatchInfoData?.matchInfo?.tossResults).length > 2 && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                        tossData = {
                          tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                          decision: MatchInfoData?.matchInfo?.tossResults?.decision
                        };
                        playerStatus = true;
                      }
                    }
                  }
                } else {
                  const MatchInfoData = await getSingleMatchWithDetails(matchId);
                  if (MatchInfoData) {
                    let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                    if (contestCount > 0) {
                      await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                    }
                    matchDetail = await model.matchInfo.create({ data: MatchInfoData, matchId: matchId });
                    if (MatchInfoData?.matchInfo?.tossResults && Object.keys(MatchInfoData?.matchInfo?.tossResults).length > 2 && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                      tossData = {
                        tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                        decision: MatchInfoData?.matchInfo?.tossResults?.decision
                      };
                      playerStatus = true;
                    }
                  }
                }
                let matchStartTimestamp = matchDetail?.data?.matchInfo?.matchStartTimestamp || 0;
                let commentariesData = await model.commentaries.findOne({ matchId: matchId });
                if (!commentariesData) {
                  let getCommentaries = await getMatchesCommentaries(matchId);
                  if (getCommentaries) {
                    let commentaryList = getCommentaries?.commentaryList || [];
                    let teams = [];
                    let bothTeam = 0;
                    for (let eleven of commentaryList) {
                      let commText = eleven?.commText.split(':');
                      let formatValue = eleven?.commentaryFormats?.bold?.formatValue;
                      if (commText[0] == 'B0$ (Playing XI)') {
                        if (teams.length == 0 || (teams.length > 0 && teams[0].teamName != formatValue[0])) {
                          bothTeam += 1;
                          let team = {
                            teamName: '',
                            Players: []
                          };
                          let playersName = [];
                          let elevenPlayers = commText[1].split(',');
                          for (let player of elevenPlayers) {
                            player = player.trim();
                            player = player.split('(');
                            playersName.push(player[0])
                          }
                          team.teamName = formatValue[0];
                          team.Players = playersName
                          teams.push(team);
                        }
                      }
                      if (bothTeam == 2) {
                        break;
                      }
                    }
                    if (bothTeam == 2) {
                      commentariesData = await model.commentaries.create({ matchId: matchId, data: getCommentaries, playingXI: teams });
                    }
                  }
                }
                let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                if (contestCount > 0) {
                  let date = moment().valueOf();
                  let matchStartDate = moment(Number(startDate)).valueOf();
                  if (date >= matchStartDate) {
                    let contestDetails = await model.contest.find({ 'match_details.matchInfo.matchId': matchId, template_type: 'non_guaranteed', isRefunded: false }, { contest_size: 1, joinCount: 1 });
                    console.log('contestDetails', contestDetails);
                    for (const contestDetail of contestDetails) {
                      if (contestDetail.joinCount > 0 && contestDetail.contest_size > contestDetail.joinCount) {
                        await module.refundAmountToNonGuaranteed(contestDetail._id);
                      }
                    }
                  }
                  let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId, isResult: false })
                  if (isMatch && isMatch?.data?.isMatchComplete) {
                    if (isMatch?.data?.scoreCard.length >= 2) {
                      // let scoreCards = isMatch?.data.scoreCard;
                      // module.playersPointsReset(matchId, scoreCards, true, false);
                      let leanBackMatch = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchId }, null, { sort: { _id: -1 } });
                      if (leanBackMatch) {
                        let commentariesData = await model.commentaries.findOne({ matchId: matchId });
                        if (commentariesData && commentariesData.isPlayerOfMatch) {
                          let scoreCard = isMatch?.data?.scoreCard || [];
                          for (let e = 0; e < scoreCard.length; e++) {
                            let bowlTeamId = scoreCard[e]?.bowlTeamDetails?.bowlTeamId;
                            let bowlersData = scoreCard[e]?.bowlTeamDetails?.bowlersData;
                            let bowlData = [];
                            bowlData.push(...Object.values(bowlersData));
                            for (let a = 0; a < bowlData.length; a++) {
                              let bowlerId = bowlData[a]?.bowlerId;
                              let economy = bowlData[a]?.economy;
                              let overs = bowlData[a]?.overs;
                              let economyPointObj = await module.economyPointSystem(matchFormat, economy, overs);
                              let bowlPoints = economyPointObj?.bowlPoints;
                              let matchPlayersData = await model.matchPlayers.findOne({ matchId: matchId });
                              if (matchPlayersData && bowlTeamId && bowlerId) {
                                console.log('matchId=============1', matchId);
                                console.log('bowlTeamId=============1', bowlTeamId);
                                console.log('bowlerId=============1', bowlerId);
                                console.log('economyPointSystem pointObj=============', economyPointObj);
                                let points = matchPlayersData?.teams[bowlTeamId]?.players[bowlerId]?.points || 0;
                                points = points + +bowlPoints;
                                let kye = `teams.${bowlTeamId}.players.${bowlerId}.points`;
                                let update = { [kye]: +points }
                                let oversBowledkye = `teams.${bowlTeamId}.players.${bowlerId}.oversBowled`;
                                update[oversBowledkye] = +overs;
                                let erkye = `teams.${bowlTeamId}.players.${bowlerId}.er`;
                                update[erkye] = +economy;
                                let erPointskye = `teams.${bowlTeamId}.players.${bowlerId}.erPoints`;
                                update[erPointskye] = +economyPointObj?.erPoints;
                                console.log('update=============', JSON.stringify(update), null, 2);
                                let updateBowlerPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update);
                                if (updateBowlerPlayers) {
                                  let matchData = {
                                    matchId: matchId,
                                    teamId: bowlTeamId,
                                    playerId: bowlerId,
                                    points: points,
                                    credit_points: updateBowlerPlayers?.teams[bowlTeamId]?.players[bowlerId]?.credit_points || 0,
                                    average: updateBowlerPlayers?.teams[bowlTeamId]?.players[bowlerId]?.average || 0
                                  }
                                  module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                                    console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                                  });
                                }
                              }
                            }
                          }
                          module.winningPrizeDistribution(matchId);
                          // if(isInternational){
                          module.playersLastMatchesUpdate(matchId, matchFormat);
                          // }
                          let setting = global.setting;
                          if (commentariesData && commentariesData.data.matchHeader.seriesName == setting.seriesName) {
                            module.winningPointsUpdateOnMonkeyPicks(matchId);
                          }

                        } else {
                          let getCommentaries = await getMatchesCommentaries(matchId);
                          if (getCommentaries && getCommentaries.matchHeader.playersOfTheMatch.length > 0) {
                            let commentaries = await model.commentaries.findOneAndUpdate({ matchId: matchId }, { $set: { data: getCommentaries, isPlayerOfMatch: true } }, { new: true });
                            if (commentaries) {
                              let format = ['Test', 'TEST']
                              matchFormat = format.includes(matchFormat) ? 'Test Match' : matchFormat;
                              let fantasyPoints = await model.fantasyPoints.findOne({ format: matchFormat });
                              let point_system = fantasyPoints?.point_system || [];
                              let fantasyPoint = [];
                              if (point_system.length > 0) {
                                fantasyPoint = point_system.find((bat) => bat.category == 'Strike Rate');
                                fantasyPoint = fantasyPoint?.points_data || [];
                              }
                              let inningsIds = [1, 2];
                              if (matchFormat == 'Test Match') {
                                inningsIds = [3, 4];
                              }
                              for (let i = 0; i < inningsIds.length; i++) {
                                let notOutPlayersData = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchId, "data.inningsId": inningsIds[i] }, null, { sort: { _id: -1 } });
                                if (notOutPlayersData) {
                                  let batsmanStriker = notOutPlayersData?.data?.batsmanStriker;
                                  let teamId = notOutPlayersData?.data?.batTeam?.teamId;
                                  let matchPlayersData = await model.matchPlayers.findOne({ matchId: matchId });
                                  if (batsmanStriker?.batName != "") {
                                    let batId = batsmanStriker?.batId;
                                    let batStrikeRate = batsmanStriker?.batStrikeRate;
                                    let batPoints = 0;
                                    let playerSr = 0;
                                    let points;
                                    for (let i = 0; i < fantasyPoint.length; i++) {
                                      let stkr1 = fantasyPoint[i].text.split(' ')[0]
                                      let stkr2 = fantasyPoint[i].text.split(' ')[5]
                                      if (batStrikeRate >= Number(stkr1) && batStrikeRate < Number(stkr2)) {
                                        batPoints += Number(fantasyPoint[i].points);
                                        playerSr = Number(fantasyPoint[i].points);
                                        break;
                                      }
                                    }
                                    let update = {};
                                    if (batId) {
                                      points = matchPlayersData?.teams[teamId]?.players[batId]?.points || 0;
                                      points = points + Number(batPoints)
                                      let kye = `teams.${teamId}.players.${batId}.points`;
                                      update = { [kye]: Number(points) };
                                      let srkye = `teams.${teamId}.players.${batId}.sr`;
                                      update[srkye] = Number(batStrikeRate);
                                      let srPointskye = `teams.${teamId}.players.${batId}.srPoints`;
                                      update[srPointskye] = playerSr;
                                    }
                                    let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update);
                                    if (updateMatchBatsmanPlayer && points) {
                                      let matchData = {
                                        matchId: matchId,
                                        teamId: teamId,
                                        playerId: batId,
                                        points: points,
                                        credit_points: updateMatchBatsmanPlayer.teams[teamId].players[batId].credit_points,
                                        average: updateMatchBatsmanPlayer.teams[teamId].players[batId].average
                                      }
                                      module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                                        console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                                      });
                                    }
                                  }
                                  let batsmanNonStriker = notOutPlayersData?.data?.batsmanNonStriker;
                                  if (batsmanNonStriker?.batName != "") {
                                    let batId = batsmanNonStriker?.batId;
                                    let batStrikeRate = batsmanNonStriker?.batStrikeRate;
                                    let batPoints = 0;
                                    let playerSr = 0;
                                    let points;
                                    for (let i = 0; i < fantasyPoint.length; i++) {
                                      let stkr1 = fantasyPoint[i].text.split(' ')[0]
                                      let stkr2 = fantasyPoint[i].text.split(' ')[5]
                                      if (batStrikeRate >= Number(stkr1) && batStrikeRate < Number(stkr2)) {
                                        batPoints += Number(fantasyPoint[i].points);
                                        playerSr = Number(fantasyPoint[i].points);
                                        break;
                                      }
                                    }
                                    let update = {};
                                    if (batId) {
                                      points = matchPlayersData?.teams[teamId]?.players[batId]?.points || 0;
                                      points = points + +batPoints
                                      let kye = `teams.${teamId}.players.${batId}.points`;
                                      update = { [kye]: +points };
                                      let srkye = `teams.${teamId}.players.${batId}.sr`;
                                      update[srkye] = +batStrikeRate;
                                      let srPointskye = `teams.${teamId}.players.${batId}.srPoints`;
                                      update[srPointskye] = playerSr;
                                    }
                                    let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update);
                                    if (updateMatchBatsmanPlayer && points) {
                                      let matchData = {
                                        matchId: matchId,
                                        teamId: teamId,
                                        playerId: batId,
                                        points: points,
                                        credit_points: updateMatchBatsmanPlayer.teams[teamId].players[batId].credit_points,
                                        average: updateMatchBatsmanPlayer.teams[teamId].players[batId].average
                                      }
                                      module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                                        console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                                      });
                                    }
                                  }
                                }
                              }
                              let pomid = commentaries?.data?.matchHeader?.playersOfTheMatch[0]?.id;
                              fantasyPoints = [];
                              if (point_system.length > 0) {
                                fantasyPoints = point_system.find((bowl) => bowl.category == 'Other');
                                fantasyPoints = fantasyPoints?.points_data || [];
                              }
                              let playerOfMatch = 0;
                              for (let fantasyPoint of fantasyPoints) {
                                if (fantasyPoint.points_type == 'Player Of The Match') {
                                  playerOfMatch = +fantasyPoint.points;
                                  break;
                                }
                              }
                              if (playerOfMatch > 0) {
                                let matchPlayersData = await model.matchPlayers.findOne({ matchId: matchId });
                                let team1 = commentaries?.data?.matchHeader?.team1?.id || 0;
                                let team2 = commentaries?.data?.matchHeader?.team2?.id || 0;
                                let teams = [];
                                if (team1 > 0 && team2 > 0) {
                                  teams = [team1, team2];
                                }
                                let playerOfMatchId;
                                let temaId;
                                for (let i = 0; i < teams.length; i++) {
                                  let players = matchPlayersData.teams[teams[i]].players;
                                  Object.entries(players).forEach(([key, val]) => {
                                    if (val.id == pomid) {
                                      playerOfMatchId = val.id
                                      temaId = teams[i];
                                    }
                                  });
                                }
                                console.log('matchId=============1', matchId);
                                console.log('temaId=============1', temaId);
                                console.log('playerOfMatchId=============1', playerOfMatchId);
                                if (matchPlayersData && matchId && temaId && playerOfMatchId) {
                                  let points = matchPlayersData.teams[temaId].players[playerOfMatchId].points || 0;
                                  console.log('points', points)
                                  points = points + +playerOfMatch;
                                  console.log('points2', points)
                                  let kye = `teams.${temaId}.players.${playerOfMatchId}.points`;
                                  let pomPointskye = `teams.${temaId}.players.${playerOfMatchId}.playerOfMatchPoints`;
                                  let pomKey = `teams.${temaId}.players.${playerOfMatchId}.playerOfMatch`;
                                  console.log('kye=============2', JSON.stringify(kye, null, 2));
                                  let update = { [kye]: +points, [pomPointskye]: playerOfMatch, [pomKey]: 'Yes' }
                                  console.log('update=============', JSON.stringify(update), null, 2);
                                  let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, update);
                                  if (updateMatchBatsmanPlayer) {
                                    let matchData = {
                                      matchId: matchId,
                                      teamId: temaId,
                                      playerId: playerOfMatchId,
                                      points: points,
                                      credit_points: updateMatchBatsmanPlayer.teams[temaId].players[playerOfMatchId].credit_points,
                                      average: updateMatchBatsmanPlayer.teams[temaId].players[playerOfMatchId].average
                                    }
                                    module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
                                      console.error('catche error in pointsUpdateOnTeamPlayers:', err)
                                    });
                                  }
                                }
                              }
                            }
                          }
                        }
                      } else {
                        module.refundAmountToParticipants(matchId);
                      }
                    } else {
                      module.refundAmountToParticipants(matchId);
                    }
                  }
                  // console.log('matchId-------',matchId);
                  let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId })
                  let isPlayingXI = false;
                  let bothXI = 0;
                  let bothTeam = 0;
                  if (!matchPlayers) {
                    console.log('if matchId-------', matchId);
                    let data = {};
                    let matchInfo = seriesAdWrapper[k]?.matchInfo;
                    for (let l = 1; l < 3; l++) {
                      let team = matchInfo[`team${l}`];
                      console.log('getTeamByMatchId', matchId, team.teamId);
                      let getTeam = await getTeamByMatchId(matchId, team.teamId); // if both team playing XI declate then (isPlayingXI true)
                      console.log('getTeam', getTeam, matchData.type);
                      if (getTeam && team.teamSName != 'TBC') {
                        data[`${team.teamId}`] = team;
                        if (getTeam?.players?.Squad.length >= 11) {
                          bothTeam += 1;
                          data[`${team.teamId}`].players = await mapPlayers(getTeam.players.Squad, 2);
                        } else {
                          let playingXI = getTeam?.players['playing XI']
                          if (playingXI.length >= 11) {
                            bothTeam += 1;
                            bothXI += 1;
                            playingXI = await mapPlayers(playingXI, 1);
                          }
                          let bench = getTeam?.players['bench'] || [];
                          if (bench.length > 0) {
                            bench = await mapPlayers(bench, 0);
                          }
                          data[`${team.teamId}`].players = { ...playingXI, ...bench }
                        }
                      }
                    }
                    if (bothXI == 2) {
                      isPlayingXI = true;
                    }
                    let isEmpty = (obj) => Object.keys(obj).length === 0;
                    if (!isEmpty(data) && bothTeam == 2) {
                      matchPlayers = await model.matchPlayers.create({ matchId: matchId, teams: data, type: 'live', isPlayingXI: isPlayingXI, matchFormat: matchFormat, matchType: matchType, seriesId: seriesId, seriesName: seriesName, matchStartTimestamp: matchStartTimestamp });
                    }
                  } else if (matchPlayers && !matchPlayers?.isPlayingXI) {
                    let data = {};
                    let matchInfo = seriesAdWrapper[k]?.matchInfo;
                    let commentariesData = await model.commentaries.findOne({ matchId: matchId });
                    if (commentariesData && commentariesData?.playingXI.length > 0) {
                      await module.playingXIStatusUpdate(matchId, commentariesData?.playingXI, type)
                      isPlayingXI = true;
                      bothTeam = 2;
                    } else {
                      for (let l = 1; l < 3; l++) {
                        let team = matchInfo[`team${l}`];
                        console.log('for loop upcoming live matchId-------', team);
                        let getTeam = await getTeamByMatchId(matchId, team.teamId); // if both team playing XI declate then (isPlayingXI true)
                        if (getTeam && team.teamSName != 'TBC') {
                          data[`${team.teamId}`] = team;
                          if (getTeam?.players?.Squad?.length >= 11) {
                            bothTeam += 1;
                            data[`${team.teamId}`].players = await mapPlayers(getTeam.players.Squad, 2);
                          } else {
                            let playingXI = getTeam?.players['playing XI'] || [];
                            if (playingXI.length >= 11) {
                              bothXI += 1;
                              bothTeam += 1;
                              playingXI = await mapPlayers(playingXI, 1);
                            }
                            let bench = getTeam?.players['bench'] || [];
                            if (bench.length > 0) {
                              bench = await mapPlayers(bench, 0);
                            }
                            data[`${team.teamId}`].players = { ...playingXI, ...bench }
                          }
                        }
                      }
                      if (bothXI == 2) {
                        isPlayingXI = true;
                      }
                      console.log('bothXI isPlayingXI', bothXI, isPlayingXI);
                      // console.log('data-----------------',data);
                      if (Object.keys(data).length > 0 && isPlayingXI) {
                        matchPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { $set: { teams: data, type: 'live', isPlayingXI: isPlayingXI, isCredit: false, isToss: false } }, { new: true });
                      }
                    }
                  }
                  if (matchPlayers && !matchPlayers?.isCredit) {
                    module.salaryCalculation(matchId).catch((err) => {
                      console.error('catch error in salaryCalculation:', err)
                    });
                    module.createPlayerSelectCount(matchId).catch((err) => {
                      console.error('catch error in createPlayerSelectCount:', err)
                    });
                  }
                  console.log('playerStatusUpdate======', bothTeam, playerStatus, matchPlayers?.isToss)
                  if (playerStatus && !matchPlayers?.isToss) {
                    module.playerStatusUpdate(matchId, tossData)
                  }
                  if (isPlayingXI) {
                    module.fourPointsUpdate(matchId)
                  }
                  if (matchPlayers && !matchPlayers.isfaceImage) {
                    // await module.playerFaceImageUpdate(matchId)
                    // await module.checkFaceImage(matchId);
                    console.log('if playingXIUpdate', matchId);
                  }
                  await model.matchPlayers.updateOne({ matchId: matchId }, { type: 'live' });
                } else {
                  let date = moment().valueOf();
                  let matchStartDate = moment(Number(startDate)).valueOf();
                  if (date >= matchStartDate) {
                    let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId })
                    let isPlayingXI = false;
                    let bothXI = 0;
                    let bothTeam = 0;
                    if (matchPlayers && !matchPlayers?.isPlayingXI) {
                      let data = {};
                      let matchInfo = seriesAdWrapper[k]?.matchInfo;
                      for (let l = 1; l < 3; l++) {
                        let team = matchInfo[`team${l}`];
                        console.log('for loop upcoming live matchId-------', team);
                        let getTeam = await getTeamByMatchId(matchId, team.teamId); // if both team playing XI declate then (isPlayingXI true)
                        if (getTeam && team.teamSName != 'TBC') {
                          data[`${team.teamId}`] = team;
                          if (getTeam?.players?.Squad?.length >= 11) {
                            bothTeam += 1;
                            data[`${team.teamId}`].players = await mapPlayers(getTeam.players.Squad, 2);
                          } else {
                            let playingXI = getTeam?.players['playing XI'] || [];
                            if (playingXI.length >= 11) {
                              bothXI += 1;
                              bothTeam += 1;
                              playingXI = await mapPlayers(playingXI, 1);
                            }
                            let bench = getTeam?.players['bench'] || [];
                            if (bench.length > 0) {
                              bench = await mapPlayers(bench, 0);
                            }
                            data[`${team.teamId}`].players = { ...playingXI, ...bench }
                          }
                        }
                      }
                      if (bothXI == 2) {
                        isPlayingXI = true;
                      }
                      console.log('bothXI isPlayingXI', bothXI, isPlayingXI);
                      // console.log('data-----------------',data);
                      if (Object.keys(data).length > 0 && isPlayingXI) {
                        matchPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { teams: data, type: 'live', isPlayingXI: isPlayingXI, isCredit: false, isToss: false }, { new: true });
                      }
                    }
                    // if (!matchPlayers?.isCredit) {
                    //   module.salaryCalculation(matchId).catch((err) => {
                    //     console.error('catch error in salaryCalculation:', err)
                    //   });
                    // }
                    // console.log('playerStatusUpdate======', bothTeam, playerStatus, matchPlayers?.isToss)
                    // if (playerStatus && !matchPlayers?.isToss) {
                    //   module.playerStatusUpdate(matchId, tossData)
                    // }
                    // if (isPlayingXI) {
                    //   module.fourPointsUpdate(matchId)
                    // }
                    if (matchPlayers && !matchPlayers.isfaceImage) {
                      // await module.playerFaceImageUpdate(matchId)
                      // await module.checkFaceImage(matchId);
                      console.log('else playingXIUpdate', matchId);
                    }
                    let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId, isResult: false })
                    if (isMatch && isMatch?.data?.isMatchComplete) {
                      if (isMatch?.data?.scoreCard.length >= 2) {
                        let scoreCards = isMatch?.data.scoreCard;
                        scoreCards = scoreCards.slice(-2);
                        await module.playersPointsReset(matchId, scoreCards, false, true);
                        module.playersLastMatchesUpdate(matchId, matchFormat);
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      // console.log('leanbackMatchesData',JSON.stringify(leanbackMatchesData,null,2))
    } catch (error) {
      console.log("error while fetching Terms of services data", error);
    }
  }

  module.getMatchList = async (req, res) => {
    try {
      console.log("getMatchList called");
      let type = 'upcoming';
      let matchData = await model.match.findOne({ type: type });
      if (matchData) {
        let typeMatches = matchData?.data?.typeMatches || [];
        for (let i = 0; i < typeMatches.length; i++) {
          let seriesMatches = typeMatches[i]?.seriesMatches;
          let matchType = typeMatches[i]?.matchType;
          // console.log('seriesMatches',seriesMatches)
          for (let j = 0; j < seriesMatches.length; j++) {
            let seriesAdWrapper = seriesMatches[j]?.seriesAdWrapper?.matches;
            let seriesId = seriesMatches[j]?.seriesAdWrapper?.seriesId;
            let seriesName = seriesMatches[j]?.seriesAdWrapper?.seriesName;
            // console.log('seriesAdWrapper',seriesAdWrapper)
            for (let k = 0; k < seriesAdWrapper?.length; k++) {
              let matchId = seriesAdWrapper[k]?.matchInfo?.matchId;
              let matchFormat = seriesAdWrapper[k]?.matchInfo?.matchFormat;
              matchFormat = matchFormat == 'TEST' ? 'Test' : matchFormat;
              console.log('matchId', matchId)
              if (matchId) {
                let startDate = seriesAdWrapper[k]?.matchInfo?.startDate;
                // console.log('matchId-------',matchId);
                let scoresData = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId })
                if (!scoresData) {
                  const liveMatchDetails = await getMatchScoreCard(matchId);
                  if (liveMatchDetails) {
                    await model.matchScoresData.create({ data: liveMatchDetails });
                  }
                }
                let tossData = {};
                let playerStatus = false;
                let isEmpty = (obj) => Object.keys(obj).length === 3;
                let matchDetail = await model.matchInfo.findOne({ matchId: matchId })
                if (matchDetail) {
                  // let date = moment().valueOf();
                  // let startDate = moment(Number(matchDetail?.data?.matchInfo?.matchStartTimestamp)).subtract(60, 'minutes').valueOf();
                  // let matchStartDate = moment(Number(startDate)).subtract(60, 'minutes').valueOf();
                  // if (date >= matchStartDate) {
                  if (matchDetail?.data?.matchInfo?.tossResults) {
                    if (!isEmpty(matchDetail?.data?.matchInfo?.tossResults)) {
                      const MatchInfoData = await getSingleMatchWithDetails(matchId);
                      if (MatchInfoData) {
                        await model.matchInfo.updateOne({ matchId: matchId }, { $set: { data: MatchInfoData } });
                        let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                        if (contestCount > 0) {
                          await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                        }
                        if (isEmpty(MatchInfoData?.matchInfo?.tossResults) && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                          tossData = {
                            tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                            decision: MatchInfoData?.matchInfo?.tossResults?.decision
                          };
                          playerStatus = true;
                        }
                      }
                    } else if (isEmpty(matchDetail?.data?.matchInfo?.tossResults) && matchDetail?.data?.matchInfo?.tossResults?.decision != '') {
                      tossData = {
                        tossWinnerId: matchDetail?.data?.matchInfo?.tossResults?.tossWinnerId,
                        decision: matchDetail?.data?.matchInfo?.tossResults?.decision
                      };
                      playerStatus = true;
                    }
                  } else {
                    const MatchInfoData = await getSingleMatchWithDetails(matchId);
                    if (MatchInfoData) {
                      let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                      if (contestCount > 0) {
                        await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                      }
                      await model.matchInfo.updateOne({ matchId: matchId }, { $set: { data: MatchInfoData } });
                      if (MatchInfoData?.matchInfo?.tossResults && isEmpty(MatchInfoData?.matchInfo?.tossResults) && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                        tossData = {
                          tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                          decision: MatchInfoData?.matchInfo?.tossResults?.decision
                        };
                        playerStatus = true;
                      }
                    }
                  }
                  // }
                } else {
                  const MatchInfoData = await getSingleMatchWithDetails(matchId);
                  if (MatchInfoData) {
                    let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                    if (contestCount > 0) {
                      await model.contest.updateMany({ "match_details.matchInfo.matchId": matchId }, { match_details: MatchInfoData });
                    }
                    matchDetail = await model.matchInfo.create({ data: MatchInfoData, matchId: matchId });
                    if (MatchInfoData?.matchInfo?.tossResults && isEmpty(MatchInfoData?.matchInfo?.tossResults) && MatchInfoData?.matchInfo?.tossResults?.decision != '') {
                      tossData = {
                        tossWinnerId: MatchInfoData?.matchInfo?.tossResults?.tossWinnerId,
                        decision: MatchInfoData?.matchInfo?.tossResults?.decision
                      };
                      playerStatus = true;
                    }
                  }
                }
                let matchStartTimestamp = matchDetail?.data?.matchInfo?.matchStartTimestamp || 0;
                let commentariesData = await model.commentaries.findOne({ matchId: matchId });

                if (!commentariesData && matchDetail) {
                  let date = moment().valueOf();
                  let matchStartDate = moment(Number(startDate)).subtract(60, 'minutes').valueOf();
                  if (date >= matchStartDate) {
                    let getCommentaries = await getMatchesCommentaries(matchId);
                    if (getCommentaries) {
                      let commentaryList = getCommentaries?.commentaryList || [];
                      let teams = [];
                      let bothTeam = 0;
                      for (let eleven of commentaryList) {
                        let commText = eleven?.commText.split(':');
                        let formatValue = eleven?.commentaryFormats?.bold?.formatValue;
                        if (commText[0] == 'B0$ (Playing XI)') {
                          if (teams.length == 0 || (teams.length > 0 && teams[0].teamName != formatValue[0])) {
                            bothTeam += 1;
                            let team = {
                              teamName: '',
                              Players: []
                            };
                            let playersName = [];
                            let elevenPlayers = commText[1].split(',');
                            for (let player of elevenPlayers) {
                              player = player.trim();
                              player = player.split('(');
                              playersName.push(player[0])
                            }
                            team.teamName = formatValue[0];
                            team.Players = playersName
                            teams.push(team);
                          }
                        }
                        if (bothTeam == 2) {
                          break;
                        }
                      }
                      if (bothTeam == 2) {
                        commentariesData = await model.commentaries.create({ matchId: matchId, data: getCommentaries, playingXI: teams });
                      }
                    }
                  }
                }
                let date = moment().valueOf();
                let matchStartDate = moment(Number(startDate)).subtract(2, 'days').valueOf();
                if (date > matchStartDate) {
                  let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId })
                  // let contestCount = await model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchId });
                  let isPlayingXI = false;
                  let bothXI = 0;
                  let bothTeam = 0;
                  if (!matchPlayers) {
                    // console.log('if matchId-------',matchId);
                    let data = {};
                    let matchInfo = seriesAdWrapper[k]?.matchInfo;
                    for (let l = 1; l < 3; l++) {
                      let team = matchInfo[`team${l}`];
                      console.log('getTeamByMatchId-------', matchId, team.teamId);
                      const getTeam = await getTeamByMatchId(matchId, team.teamId);
                      // console.log('getTeam',getTeam);
                      if (getTeam && team.teamSName != 'TBC') {
                        data[`${team.teamId}`] = team;
                        if (getTeam?.players?.Squad?.length >= 11) {
                          bothTeam += 1;
                          data[`${team.teamId}`].players = await mapPlayers(getTeam.players.Squad, 2);
                        } else {
                          let playingXI = getTeam?.players['playing XI'] || [];
                          if (playingXI?.length >= 11) {
                            bothTeam += 1;
                            bothXI += 1;
                            playingXI = await mapPlayers(playingXI, 1);
                          }
                          let bench = getTeam?.players['bench'] || [];
                          if (bench?.length > 0) {
                            bench = await mapPlayers(bench, 0);
                          }
                          data[`${team.teamId}`].players = { ...playingXI, ...bench }
                        }
                      }
                    }
                    if (bothXI == 2) {
                      isPlayingXI = true;
                    }
                    if (Object.keys(data).length > 0 && bothTeam == 2) {
                      matchPlayers = await model.matchPlayers.create({ matchId: matchId, teams: data, type: 'upcoming', isPlayingXI: isPlayingXI, matchFormat: matchFormat, matchType: matchType, seriesId: seriesId, seriesName: seriesName, matchStartTimestamp: matchStartTimestamp });
                    }
                  } else if (matchPlayers && !matchPlayers?.isPlayingXI) {
                    if (commentariesData && commentariesData?.playingXI.length > 0) {
                      await module.playingXIStatusUpdate(matchId, commentariesData?.playingXI, type)
                      isPlayingXI = true;
                    }
                  }
                  if (matchPlayers && bothTeam == 2) {
                    await module.checkFaceImage(matchId);
                    module.salaryCalculation(matchId);
                    module.createPlayerSelectCount(matchId).catch((err) => {
                      console.error('catch error in createPlayerSelectCount:', err)
                    });
                    console.log('getMatchList checkFaceImage:', matchId);
                  }
                  if (matchPlayers && !matchPlayers?.isToss && playerStatus) {
                    module.playerStatusUpdate(matchId, tossData)
                  }
                  if (matchPlayers && isPlayingXI) {
                    module.fourPointsUpdate(matchId)
                  }
                }
              }
            }
          }
        }
      }
      matchData = await model.match.findOne({ type: 'recent' });
      if (matchData) {
        let typeMatches = matchData?.data?.typeMatches || [];
        for (let i = 0; i < typeMatches.length; i++) {
          let seriesMatches = typeMatches[i]?.seriesMatches;
          // console.log('seriesMatches',seriesMatches)
          for (let j = 0; j < seriesMatches.length; j++) {
            let seriesAdWrapper = seriesMatches[j]?.seriesAdWrapper?.matches;
            // console.log('seriesAdWrapper',seriesAdWrapper)
            for (let k = 0; k < seriesAdWrapper?.length; k++) {
              let matchId = seriesAdWrapper[k]?.matchInfo?.matchId
              // console.log('matchId',matchId)
              if (matchId) {
                // console.log('matchId-------',matchId);
                let matchPlayers = await model.matchPlayers.countDocuments({ matchId: matchId })
                if (matchPlayers > 0) {
                  // console.log('if matchId-------',matchId);
                  await model.matchPlayers.updateOne({ matchId: matchId }, { $set: { type: 'recent' } });
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.log("catch error in getMatchList:", error);
    }
  }

  module.updateMatchList = async (req, res) => {
    try {
      console.log("updateMatchList called");
      let types = ['live', 'recent', 'upcoming']
      for (let i = 0; i < types.length; i++) {
        let matchData = await model.match.countDocuments({ type: types[i] });
        const getMatchList = await getMatchesList(types[i]);
        // console.log('getMatchList',types[i],JSON.stringify(getMatchList,null,2))
        if (matchData > 0) {
          // console.log('update date',getMatchList?.responseLastUpdated, matchData?.data?.responseLastUpdated);
          if (getMatchList) {
            matchData = await model.match.findOneAndUpdate(
              { 'type': types[i] },
              { data: getMatchList },
              { upsert: true, new: true }
            )
          } else {
            matchData = await model.match.findOneAndUpdate(
              { 'type': types[i] },
              { data: {} },
              { upsert: true, new: true }
            )
          }
        } else {
          if (getMatchList == '') {
            matchData = await model.match.create({ data: {}, type: types[i] });
          } else {
            matchData = await model.match.create({ data: getMatchList, type: types[i] });
          }
        }
      }
    } catch (error) {
      console.log("catch error in updateMatchList:", error);
    }
  }

  // module.updateMatchesList = async (req, res) => {
  //   try {
  //     console.log("updateMatchesList called");
  //     let matchesData = await model.match.find();
  //     // console.log('matchesData', matchesData);
  //     if (matchesData.length > 0) {
  //       // for (let i = 0; i < matchesData.length; i++) {
  //        for (let match of matchesData) {
  //         let type = match?.type;
  //         let typeMatches = match?.data?.typeMatches || [];
  //         // typeMatches.forEach(typeMatch => {
  //         for (let typeMatch of typeMatches) {
  //           let matchType = typeMatch?.matchType;
  //           if (typeMatch?.seriesMatches.length > 0) {
  //             // typeMatch.seriesMatches.forEach(seriesMatch => {
  //             let seriesMatches = typeMatch?.seriesMatches;
  //             for (let seriesMatch of seriesMatches) {
  //               if (seriesMatch?.seriesAdWrapper && seriesMatch?.seriesAdWrapper?.matches.length > 0) {
  //                 let matchesLists = seriesMatch?.seriesAdWrapper?.matches;
  //                 // seriesMatch.seriesAdWrapper.matches.forEach(async matches => {
  //                 for (let matches of matchesLists) {
  //                   // console.log('matches',matches);
  //                   let matchFormat = matches.matchInfo.matchFormat;
  //                   let matchId = matches.matchInfo.matchId;
  //                   let startDate = matches?.matchInfo?.startDate;
  //                   let matchesListData = await model.matchesList.findOne({ matchId: matchId });
  //                   if (matchesListData) {
  //                     await model.matchesList.updateOne({ matchId: matchId }, { data: matches, type: type });
  //                   } else {
  //                     await model.matchesList.create({ matchType: matchType, matchId: matchId, data: matches, matchFormat: matchFormat, type: type });
  //                   }
  //                 }
  //                 // })
  //               }
  //             }
  //             // });
  //           }
  //         }
  //         // });
  //       }
  //     }

  //   } catch (error) {
  //     console.log("catch error in updateMatchesList:", error);
  //   }
  // }

  module.updateMatchesList = async (req, res) => {
    try {
      const matchesData = await model.match.find();
      if (matchesData.length === 0) return;

      // Flatten the nested loops and process matches in parallel
      const matchUpdates = [];

      for (const match of matchesData) {
        // const { type, data: { typeMatches } } = match;
        const type = match?.type;
        const typeMatches = match?.data?.typeMatches || [];
        for (const typeMatch of typeMatches) {
          // const { matchType, seriesMatches } = typeMatch;
          const matchType = typeMatch?.matchType;
          if (typeMatch?.seriesMatches && typeMatch?.seriesMatches.length > 0) {
            const seriesMatches = typeMatch?.seriesMatches;
            for (const seriesMatch of seriesMatches) {
              const matchesLists = seriesMatch?.seriesAdWrapper?.matches || [];

              for (const matchInfo of matchesLists) {
                const { matchId, matchFormat, startDate } = matchInfo.matchInfo;
                if (matchId && matchFormat) {
                  // Check if the match already exists in the database
                  const matchesListData = await model.matchesList.countDocuments({ matchId: +matchId });
                  if (matchesListData > 0) {
                    // Update existing match
                    matchUpdates.push(
                      model.matchesList.updateOne(
                        { matchId },
                        { $set: { data: matchInfo, type } }
                      )
                    );
                  } else {
                    // Create new match entry
                    matchUpdates.push(
                      model.matchesList.create({
                        matchType,
                        matchId: +matchId,
                        data: matchInfo,
                        matchFormat,
                        type,
                      })
                    );
                  }
                }
              }
            }
          }
        }
      }

      // Execute all updates in parallel
      await Promise.all(matchUpdates);

    } catch (error) {
      console.log("catch error in updateMatchesList:", error);
    }
  };

  module.updateContestDetails = async (req, res) => {
    try {
      let matchLiveList = await model.matchPlayers.find({ type: "live" })
      if (matchLiveList) {
        matchLiveList.map(async (item) => {
          await model.contest.updateMany({ "match_details.matchInfo.matchId": item.matchId }, { contest_status: "Ongoing" })
        })
      }
      let matchUpcomingList = await model.matchPlayers.find({ type: "upcoming" })
      if (matchUpcomingList) {
        matchUpcomingList.map(async (item) => {
          await model.contest.updateMany({ "match_details.matchInfo.matchId": item.matchId }, { contest_status: "Upcoming" })
        })
      }
      let matchRecentList = await model.matchPlayers.find({ type: "recent" })
      if (matchRecentList) {
        matchRecentList.map(async (item) => {
          await model.contest.updateMany({ "match_details.matchInfo.matchId": item.matchId }, { contest_status: "Finished" })
        })
      }
    } catch (error) {
      console.error("catch error in updateContestDetails:", error);
    }
  }

  // module.battingPointSystem = async (format, newBatStriker, oldBatStriker) => {
  //   try {
  //     console.log('newBatStriker', newBatStriker);
  //     console.log('oldBatStriker', oldBatStriker);
  //     console.log('format', format);
  //     let matchFormat = ['Test', 'TEST']
  //     format = matchFormat.includes(format) ? 'Test Match' : format;
  //     let batRuns = 0;
  //     let data = {
  //       runFrom: [],
  //       runCount: 0,
  //       totalRun: 0,
  //       totalfour: 0,
  //       totalSixes: 0,
  //       isThirtyUpRuns: false,
  //       isHalfCentury: false,
  //       century: false,
  //       four: false
  //     };
  //     let isEmpty = (obj) => Object.keys(obj).length === 0;
  //     if (!isEmpty(oldBatStriker)) {
  //       if (newBatStriker.batFours > oldBatStriker.batFours) {
  //         data.totalfour = +newBatStriker.batFours;
  //         data.runFrom.push('Boundary Bonus')
  //         data.four = true;
  //       }
  //       if (newBatStriker.batSixes > oldBatStriker.batSixes) {
  //         data.totalSixes = +newBatStriker.batSixes;
  //         data.runFrom.push('Six Bonus')
  //       }
  //       if (newBatStriker.batRuns > oldBatStriker.batRuns) {
  //         data.totalRun = +newBatStriker.batRuns;
  //         batRuns = +newBatStriker.batRuns - +oldBatStriker.batRuns;
  //         data.runCount = +batRuns;
  //         data.runFrom.push('Runs')
  //         if (+oldBatStriker.batRuns <= 30 && +newBatStriker.batRuns > 30) {
  //           data.isThirtyUpRuns = true;
  //         } else if (+oldBatStriker.batRuns <= 50 && +newBatStriker.batRuns > 50) {
  //           data.isHalfCentury = true;
  //         } else if (+oldBatStriker.batRuns <= 100 && +newBatStriker.batRuns > 100) {
  //           data.century = true;
  //         }
  //       }
  //     } else {
  //       if (newBatStriker.batFours == 1) {
  //         data.totalfour = +newBatStriker.batFours;
  //         data.runFrom.push('Boundary Bonus')
  //         data.four = true;
  //       }
  //       if (newBatStriker.batSixes == 1) {
  //         data.totalSixes = +newBatStriker.batSixes;
  //         data.runFrom.push('Six Bonus')
  //       }
  //       if (newBatStriker.batRuns > 0) {
  //         // batRuns = +newBatStriker.batRuns);
  //         data.totalRun = +newBatStriker.batRuns;
  //         data.runCount = +newBatStriker.batRuns;
  //         data.runFrom.push('Runs')
  //       }
  //     }
  //     let sixPoints = 0;
  //     let fourPoints = 0;
  //     let runBonus = 0;
  //     let halfBonus = 0;
  //     let centuryBonus = 0;
  //     let runCount = 0;
  //     let totalRunPoint = 0;
  //     let totalFourPoint = 0;
  //     let totalSixesPoint = 0
  //     console.log('data', data)
  //     let batPoints = 0;
  //     if (data?.runCount > 0) {
  //       let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
  //       let point_system = fantasyPoints?.point_system || [];
  //       let fantasyPoint;
  //       if (point_system.length > 0) {
  //         fantasyPoint = point_system.find((bat) => bat.category == 'Batting');
  //       }
  //       fantasyPoint = fantasyPoint?.points_data || [];
  //       // console.log('fantasyPoint',fantasyPoint);
  //       for (let i = 0; i < fantasyPoint.length; i++) {
  //         if (data.runFrom.includes(fantasyPoint[i].points_type)) {
  //           if (fantasyPoint[i].points_type == 'Runs') {
  //             totalRunPoint = data.totalRun * +fantasyPoint[i].points;
  //             runCount = data.runCount * +fantasyPoint[i].points;
  //             batPoints += +runCount;
  //           } else {
  //             batPoints += +fantasyPoint[i].points;
  //             if (data.four) {
  //               totalFourPoint = data.totalfour * +fantasyPoint[i].points;
  //               fourPoints = +fantasyPoint[i].points;
  //             } else {
  //               totalSixesPoint = data.totalSixes * +fantasyPoint[i].points;
  //               sixPoints = +fantasyPoint[i].points;
  //             }
  //           }
  //         }
  //         if (data.isThirtyUpRuns && fantasyPoint[i].points_type == '30 Run Bonus') {
  //           batPoints += +fantasyPoint[i].points;
  //           runBonus = +fantasyPoint[i].points;
  //         }
  //         if (data.isHalfCentury && fantasyPoint[i].points_type == 'Half-Century Bonus') {
  //           batPoints += +fantasyPoint[i].points;
  //           halfBonus = +fantasyPoint[i].points;
  //         }
  //         if (data.century && fantasyPoint[i].points_type == 'Century Bonus') {
  //           batPoints += +fantasyPoint[i].points;
  //           centuryBonus = +fantasyPoint[i].points;
  //         }
  //       }
  //     }
  //     // console.log('batPoints',batPoints);
  //     let runObj = {
  //       runCount: runCount,
  //       totalRunPoint: totalRunPoint,
  //       batPoints: batPoints,
  //       fourPoints: fourPoints,
  //       sixPoints: sixPoints,
  //       totalFourPoint: totalFourPoint,
  //       totalSixesPoint: totalSixesPoint,
  //       runBonus: runBonus,
  //       halfBonus: halfBonus,
  //       centuryBonus: centuryBonus,
  //     }
  //     return runObj;
  //   } catch (error) {
  //     console.log("catch error in battingPointSystem:", error);
  //     return 0
  //   }
  // }

  module.battingPointSystem = async (format, newBatStriker, oldBatStriker) => {
    try {
      let matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;

      let data = {
        runFrom: [],
        runCount: 0,
        totalRun: 0,
        totalfour: 0,
        totalSixes: 0,
        isThirtyUpRuns: false,
        isHalfCentury: false,
        century: false,
        four: false
      };

      const isEmpty = obj => Object.keys(obj).length === 0;

      if (!isEmpty(oldBatStriker)) {
        if (newBatStriker.batFours > oldBatStriker.batFours) {
          data.totalfour = +newBatStriker.batFours;
          data.runFrom.push('Boundary Bonus');
          data.four = true;
        }
        if (newBatStriker.batSixes > oldBatStriker.batSixes) {
          data.totalSixes = +newBatStriker.batSixes;
          data.runFrom.push('Six Bonus');
        }
        if (newBatStriker.batRuns > oldBatStriker.batRuns) {
          data.totalRun = +newBatStriker.batRuns;
          data.runCount = +newBatStriker.batRuns - +oldBatStriker.batRuns;
          data.runFrom.push('Runs');

          if (+oldBatStriker.batRuns <= 30 && +newBatStriker.batRuns > 30) data.isThirtyUpRuns = true;
          else if (+oldBatStriker.batRuns <= 50 && +newBatStriker.batRuns > 50) data.isHalfCentury = true;
          else if (+oldBatStriker.batRuns <= 100 && +newBatStriker.batRuns > 100) data.century = true;
        }
      } else {
        if (newBatStriker.batFours == 1) {
          data.totalfour = +newBatStriker.batFours;
          data.runFrom.push('Boundary Bonus');
          data.four = true;
        }
        if (newBatStriker.batSixes == 1) {
          data.totalSixes = +newBatStriker.batSixes;
          data.runFrom.push('Six Bonus');
        }
        if (newBatStriker.batRuns > 0) {
          data.totalRun = +newBatStriker.batRuns;
          data.runCount = +newBatStriker.batRuns;
          data.runFrom.push('Runs');
        }
      }

      let batPoints = 0;
      let runObj = {
        runCount: 0,
        totalRunPoint: 0,
        batPoints: 0,
        fourPoints: 0,
        sixPoints: 0,
        totalFourPoint: 0,
        totalSixesPoint: 0,
        runBonus: 0,
        halfBonus: 0,
        centuryBonus: 0,
      };

      if (data.runCount > 0) {
        const fantasyPoint = await getFantasyPointsByCategory(format, 'Batting'); // ⚡ In-memory

        for (let rule of fantasyPoint) {
          if (data.runFrom.includes(rule.points_type)) {
            if (rule.points_type === 'Runs') {
              runObj.totalRunPoint = data.totalRun * +rule.points;
              runObj.runCount = data.runCount * +rule.points;
              batPoints += runObj.runCount;
            } else {
              batPoints += +rule.points;
              if (data.four) {
                runObj.totalFourPoint = data.totalfour * +rule.points;
                runObj.fourPoints = +rule.points;
              } else {
                runObj.totalSixesPoint = data.totalSixes * +rule.points;
                runObj.sixPoints = +rule.points;
              }
            }
          }
          if (data.isThirtyUpRuns && rule.points_type === '30 Run Bonus') {
            batPoints += +rule.points;
            runObj.runBonus = +rule.points;
          }
          if (data.isHalfCentury && rule.points_type === 'Half-Century Bonus') {
            batPoints += +rule.points;
            runObj.halfBonus = +rule.points;
          }
          if (data.century && rule.points_type === 'Century Bonus') {
            batPoints += +rule.points;
            runObj.centuryBonus = +rule.points;
          }
        }
      }

      runObj.batPoints = batPoints;
      return runObj;

    } catch (error) {
      console.log("catch error in battingPointSystem:", error);
      return 0;
    }
  };

  // module.bowlingPointSystem = async (format, newBowlerStriker, oldBowlerStriker, isFirstBowl, isWkts) => {
  //   try {
  //     const matchFormat = ['Test', 'TEST'];
  //     format = matchFormat.includes(format) ? 'Test Match' : format;

  //     const data = {};
  //     if (isWkts) {
  //       const prevWkts = newBowlerStriker.bowlWkts - 1;
  //       data.isBowlWkts = true;

  //       const bonusMilestones = {
  //         isTwoWkts: 2,
  //         isThreeWkts: 3,
  //         isFourWkts: 4,
  //         isFiveWkts: 5
  //       };

  //       for (const [key, threshold] of Object.entries(bonusMilestones)) {
  //         if (prevWkts < threshold && newBowlerStriker.bowlWkts >= threshold) {
  //           data[key] = true;
  //         }
  //       }
  //     }

  //     if (
  //       newBowlerStriker.bowlMaidens > 0 &&
  //       !isFirstBowl &&
  //       newBowlerStriker.bowlMaidens > oldBowlerStriker.bowlMaidens
  //     ) {
  //       data.isBowlMaidens = true;
  //     }

  //     let bowlPoints = 0;
  //     let wicketPoints = 0;
  //     let wicketBonusPoints = 0;
  //     let maidenOverPoints = 0;

  //     if (Object.keys(data).length > 0) {
  //       const fantasyPoints = await model.fantasyPoints.findOne({ format });
  //       const bowlingPoints = fantasyPoints?.point_system?.find(p => p.category === 'Bowling')?.points_data || [];

  //       const pointTypes = {
  //         Wicket: 'isBowlWkts',
  //         '2 Wicket Bonus': 'isTwoWkts',
  //         '3 Wicket Bonus': 'isThreeWkts',
  //         '4 Wicket Bonus': 'isFourWkts',
  //         '5 Wicket Bonus': 'isFiveWkts',
  //         'Maiden Over': 'isBowlMaidens',
  //       };

  //       for (const point of bowlingPoints) {
  //         const dataKey = pointTypes[point.points_type];
  //         if (data[dataKey]) {
  //           const value = +point.points;
  //           bowlPoints += value;

  //           if (point.points_type === 'Wicket') wicketPoints = value;
  //           if (point.points_type.includes('Wicket Bonus')) wicketBonusPoints = value;
  //           if (point.points_type === 'Maiden Over') maidenOverPoints = value;
  //         }
  //       }
  //     }

  //     return {
  //       bowlPoints,
  //       wicketPoints,
  //       wicketBonusPoints,
  //       maidenOverPoints,
  //       erPoints: 0,
  //     };
  //   } catch (error) {
  //     console.error('Error in bowlingPointSystem:', error);
  //     return 0;
  //   }
  // };

  module.bowlingPointSystem = async (
    format,
    newBowlerStriker,
    oldBowlerStriker,
    isFirstBowl,
    isWkts
  ) => {
    try {
      const matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;

      const configArr = await getFantasyPointsByCategory(format, 'Bowling') || [];

      // 🔁 Convert array → map for O(1) lookups
      const config = {};
      for (const item of configArr) {
        config[item?.points_type] = +item?.points;
      }

      let bowlPoints = 0;
      let wicketPoints = 0;
      let wicketBonusPoints = 0;
      let maidenOverPoints = 0;

      // 🏏 WICKET POINTS
      if (isWkts) {
        const currentWkts = +newBowlerStriker.bowlWkts;
        const prevWkts = currentWkts - 1;

        if (config['Wicket'] > 0) {
          wicketPoints = config['Wicket'];
          bowlPoints += wicketPoints;
        }

        // 🎯 Milestone bonuses (trigger only when crossing milestone)
        if (prevWkts < 2 && currentWkts >= 2 && config['2 Wicket Bonus']) {
          wicketBonusPoints = config['2 Wicket Bonus'];
          bowlPoints += wicketBonusPoints;
        }
        if (prevWkts < 3 && currentWkts >= 3 && config['3 Wicket Bonus']) {
          wicketBonusPoints = config['3 Wicket Bonus'];
          bowlPoints += wicketBonusPoints;
        }
        if (prevWkts < 4 && currentWkts >= 4 && config['4 Wicket Bonus']) {
          wicketBonusPoints = config['4 Wicket Bonus'];
          bowlPoints += wicketBonusPoints;
        }
        if (prevWkts < 5 && currentWkts >= 5 && config['5 Wicket Bonus']) {
          wicketBonusPoints = config['5 Wicket Bonus'];
          bowlPoints += wicketBonusPoints;
        }
      }

      // 🧤 MAIDEN OVER BONUS
      if (
        !isFirstBowl &&
        newBowlerStriker.bowlMaidens > oldBowlerStriker.bowlMaidens &&
        config['Maiden Over']
      ) {
        maidenOverPoints = config['Maiden Over'];
        bowlPoints += maidenOverPoints;
      }

      return {
        bowlPoints,
        wicketPoints,
        wicketBonusPoints,
        maidenOverPoints,
        erPoints: 0
      };

    } catch (error) {
      console.error('Error in bowlingPointSystem:', error);
      return 0;
    }
  };

  // module.economyPointSystem = async (format, economy, overs) => {
  //   try {
  //     console.log('economy', economy, format, overs);
  //     let matchFormat = ['Test', 'TEST']
  //     format = matchFormat.includes(format) ? 'Test Match' : format;
  //     let bowlPoints = 0;
  //     let erPoints = 0;
  //     let overMatch = 0;
  //     if (format != 'Test Match') {
  //       overMatch = 2
  //       if (format == 'ODI') {
  //         overMatch = 5
  //       }
  //     }
  //     if (overMatch > 0 && overs >= overMatch) {
  //       let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
  //       let point_system = fantasyPoints?.point_system || [];
  //       let fantasyPoint = [];
  //       if (point_system.length > 0) {
  //         fantasyPoint = point_system.find((bowl) => bowl.category == 'Economy Rate');
  //         fantasyPoint = fantasyPoint?.points_data || [];
  //       }
  //       for (let i = 0; i < fantasyPoint.length; i++) {
  //         if (0 == i) {
  //           let ecrate = fantasyPoint[i].text.split(' ')[3]
  //           if (economy < +ecrate) {
  //             bowlPoints += +fantasyPoint[i].points;
  //             erPoints = +fantasyPoint[i].points
  //             break;
  //           }
  //         } else if (fantasyPoint.length - 1 == i) {
  //           let ecrate = fantasyPoint[i].text.split(' ')[3]
  //           if (economy > +ecrate) {
  //             bowlPoints += +fantasyPoint[i].points;
  //             erPoints = +fantasyPoint[i].points;
  //             break;
  //           }
  //         } else {
  //           let ecrate1 = fantasyPoint[i].text.split(' ')[0]
  //           let ecrate2 = fantasyPoint[i].text.split(' ')[5]
  //           if (economy > +ecrate1 && economy < +ecrate2) {
  //             bowlPoints += +fantasyPoint[i].points;
  //             erPoints = +fantasyPoint[i].points;
  //             break;
  //           }
  //         }
  //       }
  //     }
  //     let pointObj = {
  //       bowlPoints: bowlPoints,
  //       erPoints: erPoints,
  //     }
  //     return pointObj;
  //   } catch (error) {
  //     console.log("catch error in economyPointSystem:", error);
  //     return 0;
  //   }
  // }

  module.economyPointSystem = async (format, economy, overs) => {
    try {
      const matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;

      // ❌ Economy points not applied in Test
      if (format == 'Test Match') {
        return { bowlPoints: 0, erPoints: 0 };
      }

      // 🎯 Minimum overs rule
      const minOvers = format == 'ODI' ? 5 : 2;
      if (overs < minOvers) {
        return { bowlPoints: 0, erPoints: 0 };
      }

      const economyRules = await getFantasyPointsByCategory(format, 'Economy Rate'); // ⚡ cache

      let erPoints = 0;

      for (let i = 0; i < economyRules.length; i++) {
        if (0 == i) {
          let ecrate = economyRules[i]?.text?.split(' ')[3]
          if (economy < +ecrate) {
            bowlPoints += +economyRules[i]?.points;
            erPoints = +economyRules[i]?.points
            break;
          }
        } else if (economyRules.length - 1 == i) {
          let ecrate = economyRules[i]?.text?.split(' ')[3]
          if (economy > +ecrate) {
            bowlPoints += +economyRules[i]?.points;
            erPoints = +economyRules[i]?.points;
            break;
          }
        } else {
          let ecrate1 = economyRules[i]?.text?.split(' ')[0]
          let ecrate2 = economyRules[i]?.text?.split(' ')[5]
          if (economy > +ecrate1 && economy < +ecrate2) {
            bowlPoints += +economyRules[i]?.points;
            erPoints = +economyRules[i]?.points;
            break;
          }
        }
      }

      return {
        bowlPoints: erPoints,
        erPoints
      };

    } catch (error) {
      console.log("catch error in economyPointSystem:", error);
      return 0;
    }
  };

  // module.fieldingPointSystem = async (format, catchesCount, isRunOut, isStumping, isCatch) => {
  //   try {
  //     console.log('fieldingPointSystem: format, catchesCount, isRunOut, isStumping, isCatch', format, catchesCount, isRunOut, isStumping, isCatch);
  //     let matchFormat = ['Test', 'TEST']
  //     format = matchFormat.includes(format) ? 'Test Match' : format;
  //     let data = {
  //       isThreeCatches: false
  //     };
  //     if (catchesCount > 0) {
  //       let catchWkts = catchesCount - 1;
  //       if (catchWkts > 0) {
  //         if (catchWkts < 3 && catchesCount >= 3) {
  //           data.isThreeCatches = true;
  //         }
  //       }
  //     }
  //     console.log('data', data);
  //     // let isEmpty = (obj) => Object.keys(obj).length === 0;
  //     let fieldingPoints = 0;
  //     let catchesPoints = 0;
  //     let catchesBonusPoint = 0;
  //     let runoutPoint = 0;
  //     let stumpingPoint = 0;
  //     // if (!isEmpty(data)) {
  //     let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
  //     let point_system = fantasyPoints?.point_system || [];
  //     let fantasyPoint;
  //     if (point_system.length > 0) {
  //       fantasyPoint = point_system.find((bowl) => bowl.category == 'Fielding');
  //     }
  //     fantasyPoint = fantasyPoint?.points_data || [];
  //     for (let i = 0; i < fantasyPoint.length; i++) {
  //       if (fantasyPoint[i].points_type == 'Catch' && isCatch) {
  //         fieldingPoints += +fantasyPoint[i].points;
  //         catchesPoints = catchesCount * +fantasyPoint[i].points;
  //       }
  //       if (fantasyPoint[i].points_type == '3 Catch Bonus' && data?.isThreeCatches) {
  //         fieldingPoints += +fantasyPoint[i].points;
  //         catchesBonusPoint = +fantasyPoint[i].points;
  //       }
  //       if (fantasyPoint[i].points_type == 'Runout' && isRunOut) {
  //         fieldingPoints += +fantasyPoint[i].points;
  //         runoutPoint = +fantasyPoint[i].points;
  //       }
  //       if (fantasyPoint[i].points_type == 'Stumping' && isStumping) {
  //         fieldingPoints += +fantasyPoint[i].points;
  //         stumpingPoint = +fantasyPoint[i].points;
  //       }
  //     }
  //     // }
  //     let pointObj = {
  //       fieldingPoints: fieldingPoints,
  //       catchesCount: catchesCount,
  //       catchesPoints: catchesPoints,
  //       catchesBonusPoint: catchesBonusPoint,
  //       runoutPoint: runoutPoint,
  //       stumpingPoint: stumpingPoint,
  //     }
  //     return pointObj;
  //     // return fieldingPoints;
  //   } catch (error) {
  //     console.log("catch error in fieldingPointSystem:", error);
  //     return 0;
  //   }
  // }

  module.fieldingPointSystem = async (format, catchesCount, isRunOut, isStumping, isCatch) => {
    try {
      console.log('fieldingPointSystem input:', { format, catchesCount, isRunOut, isStumping, isCatch });

      // Normalize format
      const matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;

      // Determine if bonus for 3 catches applies
      const isThreeCatches = catchesCount >= 3;

      // Initialize points
      let fieldingPoints = 0;
      let catchesPoints = 0;
      let catchesBonusPoint = 0;
      let runoutPoint = 0;
      let stumpingPoint = 0;

      // Fetch point system
      // const fantasyPoints = await model.fantasyPoints.findOne({ format: normalizedFormat });
      // const fieldingCategory = fantasyPoints?.point_system?.find(p => p.category === 'Fielding')?.points_data ?? [];
      const fieldingCategory = await getFantasyPointsByCategory(format, 'Fielding'); // ⚡ cache

      // Calculate points
      for (const point of fieldingCategory) {
        const { points_type, points } = point || {};
        const pts = +points;

        switch (points_type) {
          case 'Catch':
            if (isCatch) {
              catchesPoints = catchesCount * pts;
              fieldingPoints += catchesPoints;
            }
            break;
          case '3 Catch Bonus':
            if (isThreeCatches) {
              catchesBonusPoint = pts;
              fieldingPoints += pts;
            }
            break;
          case 'Runout':
            if (isRunOut) {
              runoutPoint = pts;
              fieldingPoints += pts;
            }
            break;
          case 'Stumping':
            if (isStumping) {
              stumpingPoint = pts;
              fieldingPoints += pts;
            }
            break;
        }
      }

      return {
        fieldingPoints,
        catchesCount,
        catchesPoints,
        catchesBonusPoint,
        runoutPoint,
        stumpingPoint,
      };
    } catch (error) {
      console.error('Error in fieldingPointSystem:', error);
      return {
        fieldingPoints: 0,
        catchesCount: 0,
        catchesPoints: 0,
        catchesBonusPoint: 0,
        runoutPoint: 0,
        stumpingPoint: 0
      }
    }
  };


  module.pointsUpdateOnTeamPlayers = async (matchData) => {
    try {
      // const timestamp = Date.now();
      // console.time(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
      console.log('matchData', matchData);
      const matchId = matchData?.matchId;

      if (!matchId) return true;

      const bulkupdates = [];
      //Generate bulkupdate query
      if (matchData.points > 0) {
        bulkupdates.push({
          "updateMany": {
            "filter": {
              "match_id": matchId,
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": matchData.playerId,
                  "isCaptain": false,
                  "isViceCaptain": false
                }
              }
            },
            "update": { "$set": { "player_list.$[elem].points": (matchData.points * 1 || 0), "player_list.$[elem].credit_points": (matchData.credit_points * 1 || 0), "player_list.$[elem].average": (matchData.average * 1 || 0) } },
            "arrayFilters": [{ "elem.player_id": matchData.playerId }],
          }
        });

        bulkupdates.push({
          "updateMany": {
            "filter": {
              "match_id": matchId,
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": matchData.playerId,
                  "isCaptain": true,
                  "isViceCaptain": false
                }
              }
            },
            "update": { "$set": { "player_list.$[elem].points": ((matchData.points * 1 || 0) * 2), "player_list.$[elem].credit_points": (matchData.credit_points * 1 || 0), "player_list.$[elem].average": (matchData.average * 1 || 0) } },
            "arrayFilters": [{ "elem.player_id": matchData.playerId }],
          }
        })

        bulkupdates.push({
          "updateMany": {
            "filter": {
              "match_id": matchId,
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": matchData.playerId,
                  "isCaptain": false,
                  "isViceCaptain": true,
                }
              }
            },
            "update": { "$set": { "player_list.$[elem].points": ((matchData.points * 1 || 0) * 1.5), "player_list.$[elem].credit_points": (matchData.credit_points * 1 || 0), "player_list.$[elem].average": (matchData.average * 1 || 0) } },
            "arrayFilters": [{ "elem.player_id": matchData.playerId }],
          }
        })

        console.log("bulkoperations to be performed for all player points", bulkupdates.length);
        // console.time(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);

        await model.contestParticipants.bulkWrite(bulkupdates).then(async data => {
          try {
            // console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);
            // console.log("Bulk Update for each player in match done in contestParticipants collection", data);

            // clearTimeout(rankAndPointsUpdateTimer);

            // rankAndPointsUpdateTimer = setTimeout(async function () {
            // const timestamp = Date.now();
            // clearTimeout(rankAndPointsUpdateTimer);
            console.log('Now Going to update total points and rakings of each teams and each contests in current match');
            //Update Total Points and Rankings
            const aggregationPointsAndRankPipeline = [
              {
                '$match': {
                  'match_id': matchId
                }
              }, {
                '$project': {
                  'contest_id': 1,
                  'team_id': '$_id',
                  'totalPoints': {
                    '$sum': '$player_list.points'
                  }
                }
              }, {
                '$group': {
                  '_id': {
                    'contest_id': '$contest_id',
                    'team_id': '$team_id'
                  },
                  'totalPoints': {
                    '$sum': '$totalPoints'
                  }
                }
              }, {
                '$sort': {
                  '_id.contest_id': 1,
                  'totalPoints': -1
                }
              }, {
                '$group': {
                  '_id': '$_id.contest_id',
                  'teams': {
                    '$push': {
                      'team_id': '$_id.team_id',
                      'totalPoints': '$totalPoints'
                    }
                  }
                }
              }, {
                '$addFields': {
                  'teams': {
                    '$map': {
                      'input': '$teams',
                      'as': 'team',
                      'in': {
                        '$mergeObjects': [
                          '$$team', {
                            'rank': {
                              '$indexOfArray': [
                                '$teams.totalPoints', '$$team.totalPoints'
                              ]
                            }
                          }
                        ]
                      }
                    }
                  }
                }
              }, {
                '$group': {
                  '_id': '$_id',
                  'teams': {
                    '$push': '$teams'
                  }
                }
              }
            ]

            // Execute the aggregation pipeline
            // console.time(`time taken in aggregation ${iteration} : ${timestamp}`);
            const result = await model.contestParticipants.aggregate(aggregationPointsAndRankPipeline);
            // console.timeEnd(`time taken in aggregation ${iteration} : ${timestamp}`);

            // Initialize bulkWrite operations array
            const bulkWritePointUpdateOperations = [];
            result.forEach(function (contest) {
              contest.teams[0].forEach(function (team) {
                bulkWritePointUpdateOperations.push({
                  updateOne: {
                    filter: { "_id": team.team_id },
                    update: {
                      $set: {
                        "points": team.totalPoints,
                        "rank": team.rank + 1
                      }
                    }
                  }
                });
              });
            });

            console.log("Total update queries in bulk update total points and ranks generated", bulkWritePointUpdateOperations.length);
            // console.time(`time taken in rank Updates ${iteration} : ${timestamp}`);

            // Execute bulkWrite operations
            // model.contestParticipants.bulkWrite(bulkWritePointUpdateOperations).then(result => {
            //   // console.log("Result of Points and rank update", result);
            //   // console.timeEnd(`time taken in rank Updates ${iteration} : ${timestamp}`);
            //   // console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
            // }).catch(err => {
            //   console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
            //   // console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
            // })


            // Execute bulkWrite operations in batches
            const batchSize = 1000; // Adjust the batch size as needed
            const totalOperations = bulkWritePointUpdateOperations.length;
            const promiseArray = [];
            for (let i = 0; i < totalOperations; i += batchSize) {
              const batchOperations = bulkWritePointUpdateOperations.slice(i, i + batchSize);
              promiseArray.push(model.contestParticipants.bulkWrite(batchOperations, { ordered: false })) // Execute bulkWrite operation with unordered flag
            }

            // console.time(`time taken in rank Updates ${iteration} : ${timestamp}`);
            Promise.all(promiseArray).then(result => {
              console.log("Result of Points and rank update", result);
              // console.timeEnd(`time taken in rank Updates ${iteration} : ${timestamp}`);
            }).catch(err => {
              console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
            })
            // }, 5000)

            // console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)

          } catch (error) {

            console.error("Error while updating ranks and total points of teams in current live match", error);
            // console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);
            // console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`);

          }
        }).catch(err => {
          console.error("error while bulk updating player contestParticipants in teams collection", err)
          // console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`)
          // console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`);
        });
      }
      return true;

    } catch (error) {
      console.log('catch error in update fantasy point in contest participants:', error);
      return false;
    }
  }

  module.handleFantasyMatchPoints = async function (matchData, contestIds = [], iteration = '') {
    try {
      const timestamp = Date.now();
      console.time(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
      const matchKey = matchData?.context?.match_key;
      console.log("webhook called...", matchKey);

      if (!matchKey) return true;

      if (!matchData?.match?.data_review?.playing_xi && matchData?.match?.status === "not_started") return true;

      if (!contestIds.length) {
        const contests = await model.contest
          .find({
            "match_details.matchId": matchKey,
            contest_status: { $in: ["Ongoing", "Finished"] },
          })
          .select("_id")
          .lean();

        console.log(`contestList for ${matchKey}`, contests.length);

        if (contests.length === 0) return true;

        contestIds = contests.map((contest) => contest._id);
      }

      const bulkupdates = [];

      //Generate bulkupdate query
      matchData.points.forEach(player => {

        bulkupdates.push({
          "updateMany": {
            "filter": {
              "contest_id": { "$in": contestIds },
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": player.player_key,
                  "isCaptain": false,
                  "isViceCaptain": false
                }
              }
            },

            "update": { "$set": { "player_list.$[elem].points": (player.points * 1 || 0) } },
            "arrayFilters": [{ "elem.player_id": player.player_key }],
          }
        });

        bulkupdates.push({
          "updateMany": {
            "filter": {
              "contest_id": { "$in": contestIds },
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": player.player_key,
                  "isCaptain": true,
                  "isViceCaptain": false
                }
              }
            },
            "update": { "$set": { "player_list.$[elem].points": (player.points * 1 || 0) * 2 } },
            "arrayFilters": [{ "elem.player_id": player.player_key }],
          }
        })

        bulkupdates.push({
          "updateMany": {
            "filter": {
              "contest_id": { "$in": contestIds },
              "player_list": { "$exists": true },
              "player_list": {
                "$elemMatch": {
                  "player_id": player.player_key,
                  "isCaptain": false,
                  "isViceCaptain": true,
                }
              }
            },
            "update": { "$set": { "player_list.$[elem].points": (player.points * 1 || 0) * 1.5 } },
            "arrayFilters": [{ "elem.player_id": player.player_key }],
          }
        })

      })

      console.log("bulkoperations to be performed for all player points", bulkupdates.length);
      console.time(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);

      model.contestParticipants.bulkWrite(bulkupdates).then(async data => {
        try {
          console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);
          // console.log("Bulk Update for each player in match done in contestParticipants collection", data);

          clearTimeout(rankAndPointsUpdateTimer);

          rankAndPointsUpdateTimer = setTimeout(async function () {
            const timestamp = Date.now();
            clearTimeout(rankAndPointsUpdateTimer);
            console.log('Now Going to update total points and rakings of each teams and each contests in current match');
            //Update Total Points and Rankings
            const aggregationPointsAndRankPipeline = [
              {
                '$match': {
                  'contest_id': { '$in': contestIds }
                }
              }, {
                '$project': {
                  'contest_id': 1,
                  'team_id': '$_id',
                  'totalPoints': {
                    '$sum': '$player_list.points'
                  }
                }
              }, {
                '$group': {
                  '_id': {
                    'contest_id': '$contest_id',
                    'team_id': '$team_id'
                  },
                  'totalPoints': {
                    '$sum': '$totalPoints'
                  }
                }
              }, {
                '$sort': {
                  '_id.contest_id': 1,
                  'totalPoints': -1
                }
              }, {
                '$group': {
                  '_id': '$_id.contest_id',
                  'teams': {
                    '$push': {
                      'team_id': '$_id.team_id',
                      'totalPoints': '$totalPoints'
                    }
                  }
                }
              }, {
                '$addFields': {
                  'teams': {
                    '$map': {
                      'input': '$teams',
                      'as': 'team',
                      'in': {
                        '$mergeObjects': [
                          '$$team', {
                            'rank': {
                              '$indexOfArray': [
                                '$teams.totalPoints', '$$team.totalPoints'
                              ]
                            }
                          }
                        ]
                      }
                    }
                  }
                }
              }, {
                '$group': {
                  '_id': '$_id',
                  'teams': {
                    '$push': '$teams'
                  }
                }
              }
            ]

            // Execute the aggregation pipeline
            console.time(`time taken in aggregation ${iteration} : ${timestamp}`);
            const result = await model.contestParticipants.aggregate(aggregationPointsAndRankPipeline);
            console.timeEnd(`time taken in aggregation ${iteration} : ${timestamp}`);

            // Initialize bulkWrite operations array
            const bulkWritePointUpdateOperations = [];
            result.forEach(function (contest) {
              contest.teams[0].forEach(function (team) {
                bulkWritePointUpdateOperations.push({
                  updateOne: {
                    filter: { "_id": team.team_id },
                    update: {
                      $set: {
                        "points": team.totalPoints,
                        "rank": team.rank + 1
                      }
                    }
                  }
                });
              });
            });

            console.log("Total update queries in bulk update total points and ranks generated", bulkWritePointUpdateOperations.length);
            // console.time(`time taken in rank Updates ${iteration} : ${timestamp}`);

            // Execute bulkWrite operations
            // models.contestParticipants.bulkWrite(bulkWritePointUpdateOperations).then(result => {
            //   // console.log("Result of Points and rank update", result);
            //   console.timeEnd(`time taken in rank Updates ${iteration} : ${timestamp}`);
            //   console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
            // }).catch(err => {
            //   console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
            //   console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)
            // })


            // Execute bulkWrite operations in batches
            const batchSize = 1000; // Adjust the batch size as needed
            const totalOperations = bulkWritePointUpdateOperations.length;
            const promiseArray = [];
            for (let i = 0; i < totalOperations; i += batchSize) {
              const batchOperations = bulkWritePointUpdateOperations.slice(i, i + batchSize);
              promiseArray.push(models.contestParticipants.bulkWrite(batchOperations, { ordered: false })) // Execute bulkWrite operation with unordered flag
            }

            console.time(`time taken in rank Updates ${iteration} : ${timestamp}`);
            Promise.all(promiseArray).then(result => {
              // console.log("Result of Points and rank update", result);
              console.timeEnd(`time taken in rank Updates ${iteration} : ${timestamp}`);
            }).catch(err => {
              console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
            })
          }, 10000)

          console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`)

        } catch (error) {

          console.error("Error while updating ranks and total points of teams in current live match", error);
          console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`);
          console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`);

        }
      }).catch(err => {

        console.error("error while bulk updating player contestParticipants in teams collection", err)
        console.timeEnd(`Total time taken in Bulk Updates ${iteration} : ${timestamp}`)
        console.timeEnd(`time taken to execute handleFantasyMatchPoints ${iteration} : ${timestamp}`);

      });

      return true;
    } catch (error) {
      console.error("Error in Utility function handleFantasyMatchPoints", error);
      return false;
    }
  };

  // module.playingXIStatusUpdate = async function (matchId, playingXI, type) {
  //   try {
  //     console.log('playingXIStatusUpdate call:', matchId);
  //     let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId, isPlayingXI: false })
  //     if (matchPlayers && matchPlayers?.teams) {
  //       let isUpdate = false;
  //       let bulkupdates = [];
  //       for (let teamId of Object.keys(matchPlayers?.teams)) {
  //         let team = matchPlayers.teams[teamId];
  //         let selectTeam = playingXI.find((playerTeam) => playerTeam.teamName == team.teamName);
  //         let Players = selectTeam?.Players || [];
  //         for (let player of Object.values(team?.players)) {
  //           let isPlaying = false;
  //           for (let playerName of Players) {
  //             if (player?.name?.trim() == playerName?.trim() || player?.fullName?.trim() == playerName?.trim() || player?.nickName?.trim() == playerName?.trim()) {
  //               bulkupdates.push({
  //                 "updateMany": {
  //                   "filter": {
  //                     "matchId": matchId,
  //                     [`teams.${teamId}.players.${player?.id}.id`]: +player?.id
  //                   },
  //                   "update": {
  //                     "$set": {
  //                       [`teams.${teamId}.players.${player?.id}.isPlaying`]: 1,
  //                       [`teams.${teamId}.players.${player?.id}.points`]: 4,
  //                     }
  //                   }
  //                 }
  //               });
  //               isPlaying = true;
  //               break;
  //             }
  //           }
  //           if (!isPlaying) {
  //             bulkupdates.push({
  //               "updateMany": {
  //                 "filter": {
  //                   "matchId": matchId,
  //                   [`teams.${teamId}.players.${player?.id}.id`]: +player?.id
  //                 },
  //                 "update": {
  //                   "$set": {
  //                     [`teams.${teamId}.players.${player?.id}.isPlaying`]: 0,
  //                   }
  //                 }
  //               }
  //             });
  //           }
  //         }
  //       }
  //       if (bulkupdates.length > 0) {
  //         await model.matchPlayers.bulkWrite(bulkupdates).then(async data => {
  //           try {
  //             isUpdate = true;
  //             console.log("bulkoperations to be performed for all player points", data);
  //           } catch (error) {
  //             console.log("Error while updating teams players", error);
  //           }
  //         }).catch(err => {
  //           console.log("error while bulk updating player matchPlayers in teams collection", err)
  //         });
  //         if (isUpdate) {
  //           await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { isPlayingXI: true, type: type });
  //         }
  //       }
  //     }
  //     return true;
  //   } catch (error) {
  //     console.log('Catch error in playingXIStatusUpdate', error);
  //     return false;
  //   }
  // }

  module.playingXIStatusUpdate = async function (matchId, playingXI, type) {
    try {
      console.log('playingXIStatusUpdate call:', matchId);

      const matchPlayers = await model.matchPlayers.findOne({ matchId, isPlayingXI: false });

      if (!matchPlayers || !matchPlayers.teams) return true;

      const bulkUpdates = [];

      for (const [teamId, team] of Object.entries(matchPlayers.teams)) {
        const selectedTeam = playingXI.find(p => p.teamName === team.teamName);
        const selectedPlayers = selectedTeam?.Players?.map(p => p.trim()) || [];

        for (const [playerId, player] of Object.entries(team.players)) {
          const nameMatches = [
            player?.name?.trim(),
            player?.fullName?.trim(),
            player?.nickName?.trim()
          ].filter(Boolean);

          const isPlaying = nameMatches.some(name => selectedPlayers.includes(name));

          const updateFields = {
            [`teams.${teamId}.players.${playerId}.isPlaying`]: isPlaying ? 1 : 0,
          };

          if (isPlaying) {
            updateFields[`teams.${teamId}.players.${playerId}.points`] = 4;
          }

          bulkUpdates.push({
            updateMany: {
              filter: {
                matchId,
                [`teams.${teamId}.players.${playerId}.id`]: +playerId
              },
              update: { $set: updateFields }
            }
          });
        }
      }

      if (bulkUpdates.length === 0) return true;

      try {
        const result = await model.matchPlayers.bulkWrite(bulkUpdates);
        console.log("Bulk operations performed for all player points:", result);

        await model.matchPlayers.updateOne(
          { matchId },
          { $set: { isPlayingXI: true, type } }
        );
      } catch (bulkErr) {
        console.error("Error during bulkWrite or final update:", bulkErr);
        return false;
      }

      return true;

    } catch (err) {
      console.error('Catch error in playingXIStatusUpdate:', err);
      return false;
    }
  };


  module.salaryCalculation = async function (matchId) {
    try {
      console.log('salaryCalculation call:', matchId);
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      if (matchPlayers && matchPlayers?.teams) {
        let isUpdate = false;
        let playerRunsDetail = [];
        for (let teamId of Object.keys(matchPlayers?.teams)) {
          let team = matchPlayers.teams[teamId];
          // console.log("🚀 ~ team:", team)
          for (let playerId of Object.keys(team?.players)) {
            let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchPlayers.matchFormat, playerId: playerId });
            let playerArray = {}
            if (playersLastMatches) {
              let Points = 0;
              if (playersLastMatches?.matches.length > 0) {
                let lastFiveMatches = playersLastMatches.matches.slice(-5);
                for (let lastFive of lastFiveMatches) {
                  if (lastFive.matchType == 'International') {
                    Points += lastFive.points;
                  } else {
                    if (!lastFive?.seriesName) {
                      Points += lastFive.points;
                    } else if (await module.checkSeriesName(matchPlayers?.seriesName, lastFive?.seriesName)) {
                      Points += lastFive.points;
                    } else {
                      if (await module.checkWeightage(lastFive?.seriesName, lastFive.matchType)) {
                        Points += lastFive.points;
                      } else {
                        Points += lastFive.points / 2;
                      }
                    }
                  }
                }
                let average = +parseFloat(Points / 5).toFixed(2);
                playerArray.teamId = teamId;
                playerArray.playerId = playerId;
                playerArray.average = average;
              } else {
                playerArray.teamId = teamId;
                playerArray.playerId = playerId;
                playerArray.average = 0.00;
              }
            } else {
              playerArray.teamId = teamId;
              playerArray.playerId = playerId;
              playerArray.average = 0.00;
            }
            playerRunsDetail.push(playerArray)
          }
        }
        // console.log(JSON.stringify(playerRunsDetail,null,2));
        if (playerRunsDetail.length > 0) {
          let bulkupdates = [];
          playerRunsDetail.sort((a, b) => b.average - a.average);
          let count = 0;
          for (let playerRuns of playerRunsDetail) {
            count += 1;
            playerRuns.rank = count;
            if (playerRuns.rank == 1 && playerRuns?.average > 0) {
              playerRuns.credits_points = 30;
              playerRuns.playerPerformance = 1;
            } else if (playerRuns.rank >= 2 && playerRuns.rank <= 3 && playerRuns?.average > 0) {
              playerRuns.credits_points = 25;
              playerRuns.playerPerformance = 1;
            } else if (playerRuns.rank >= 4 && playerRuns.rank <= 6 && playerRuns?.average > 0) {
              playerRuns.credits_points = 20;
              playerRuns.playerPerformance = 1;
            } else if (playerRuns.rank >= 7 && playerRuns.rank <= 10 && playerRuns?.average > 0) {
              playerRuns.credits_points = 15;
              playerRuns.playerPerformance = 1;
            } else if (playerRuns.rank >= 11 && playerRuns.rank <= 15 && playerRuns?.average > 0) {
              playerRuns.credits_points = 10;
              playerRuns.playerPerformance = 2;
            } else if (playerRuns.rank >= 16 && playerRuns.rank <= 22 && playerRuns?.average > 0) {
              playerRuns.credits_points = 5;
              playerRuns.playerPerformance = 2;
            } else if (playerRuns.rank >= 23) {
              playerRuns.credits_points = 0;
              playerRuns.playerPerformance = 0;
            } else if (playerRuns?.average > 0) {
              playerRuns.credits_points = 0;
              playerRuns.playerPerformance = 0;
            }
            bulkupdates.push({
              "updateMany": {
                "filter": {
                  "matchId": matchId,
                  [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.id`]: +playerRuns.playerId
                },
                "update": {
                  "$set": {
                    [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.credit_points`]: playerRuns.credits_points,
                    [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.average`]: playerRuns.average,
                    [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.playerPerformance`]: playerRuns.playerPerformance,
                    [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.rank`]: playerRuns.rank
                  }
                }
              }
            });
          }
          // console.log(JSON.stringify(bulkupdates,null,2));
          await model.matchPlayers.bulkWrite(bulkupdates).then(async data => {
            try {
              isUpdate = true;
              console.log("bulkoperations to be performed for all player points", data);
            } catch (error) {
              console.log("Error while updating teams players", error);
            }
          }).catch(err => {
            console.log("error while bulk updating player matchPlayers in teams collection", err)
          });
        }
        if (isUpdate && matchPlayers?.type == 'live') {
          await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { isCredit: true });
        }
      }
      return ({
        status: "success",
        message: "Credited Successfully"
      })
    } catch (error) {
      console.log('Catch error in salaryCalculation', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.createPlayerSelectCount = async function (matchId) {
    try {
      console.log('createPlayerSelectCount call:', matchId);
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      let playerSelectCountData = await model.playerSelectCount.findOne({ matchId: matchId });
      if (!playerSelectCountData && matchPlayers && matchPlayers?.teams) {
        let playerLastDetail = [];
        for (let teamId of Object.keys(matchPlayers?.teams)) {
          let team = matchPlayers.teams[teamId];
          for (let playerId of Object.keys(team?.players)) {
            let playerArray = {}
            let lastMatches = [];
            let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchPlayers.matchFormat, playerId: playerId });
            if (playersLastMatches) {
              if (playersLastMatches?.matches.length > 0) {
                let lastFiveMatches = playersLastMatches.matches.slice(-5);
                for (let lastFive of lastFiveMatches) {
                  lastMatches.push({ oppTeamName: lastFive.oppTeamName, Points: lastFive.points })
                }
              }
            }
            playerArray.playerId = playerId;
            playerArray.captainCount = 0;
            playerArray.viceCaptainCount = 0;
            playerArray.selectionCount = 0;
            playerArray.lastMatches = lastMatches;
            playerLastDetail.push(playerArray)
          }
        }
        if (playerLastDetail.length > 0) {
          let playerData = playerLastDetail.reduce((acc, cur) => {
            acc[cur.playerId] = {
              ...cur
            };
            return acc;
          }, {});
          await model.playerSelectCount.create({ matchId: matchId, players: playerData });
        }
      } else {
        let bulkupdates = [];
        for (let teamId of Object.keys(matchPlayers?.teams)) {
          let team = matchPlayers.teams[teamId];
          for (let playerId of Object.keys(team?.players)) {
            let lastMatches = [];
            let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchPlayers.matchFormat, playerId: playerId });
            if (playersLastMatches) {
              if (playersLastMatches?.matches.length > 0) {
                let lastFiveMatches = playersLastMatches.matches.slice(-5);
                for (let lastFive of lastFiveMatches) {
                  lastMatches.push({ oppTeamName: lastFive.oppTeamName, Points: lastFive.points })
                }
              }
            }
            if (lastMatches.length > 0) {
              bulkupdates.push({
                "updateMany": {
                  "filter": {
                    "matchId": matchId,
                    [`players.${playerId}.playerId`]: playerId
                  },
                  "update": {
                    "$set": {
                      [`players.${playerId}.lastMatches`]: lastMatches
                    }
                  }
                }
              });
            }
          }
        }
        // console.log(JSON.stringify(bulkupdates,null,2));
        if (bulkupdates.length > 0) {
          await model.playerSelectCount.bulkWrite(bulkupdates).then(async data => {
            try {
              console.log("bulkoperations to be playerSelectCount", data);
            } catch (error) {
              console.log("Error while updating playerSelectCount", error);
            }
          }).catch(err => {
            console.log("error while bulk updating lastFiveMatches in playerSelectCount", err)
          });
        }
      }
      return ({
        status: "success",
        message: "PlayerSelectCount update Succesfully"
      })
    } catch (error) {
      console.log('Catch error in createPlayerSelectCount', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.salaryAndlastFiveMatchUpdate = async function () {
    try {
      console.log('salaryAndlastFiveMatchUpdate call:');
      let matchPlayersData = await model.matchPlayers.find({ type: 'upcoming' });
      for (const matchPlayers of matchPlayersData) {
        let updateSalary = await module.salaryCalculation(matchPlayers?.matchId).catch((err) => {
          console.error('catch error in salaryCalculation:', err)
        });
        console.log('updateSalary', updateSalary)
        let updateLastMatches = await module.createPlayerSelectCount(matchPlayers?.matchId).catch((err) => {
          console.error('catch error in createPlayerSelectCount:', err)
        });
        console.log('updateLastMatches', updateLastMatches)
      }
      return ({
        status: "success",
        message: "salaryAndlastFiveMatchUpdate update successfully"
      });
    } catch (error) {
      console.log('Catch error in salaryAndlastFiveMatchUpdate', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.checkFaceImage = async function (matchId) {
    try {
      console.log('checkFaceImage call:', matchId);
      let imgUrl = 'https://static.cricbuzz.com/a/img/v1/200x200/i1/c000000/i.jpg'
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      if (matchPlayers && matchPlayers?.teams) {
        let isUpdate = false;
        let playerRunsDetail = [];
        for (let teamId of Object.keys(matchPlayers?.teams)) {
          let team = matchPlayers.teams[teamId];
          // console.log("🚀 ~ team:", team)
          for (let playerId of Object.keys(team?.players)) {
            console.log('playerId', playerId);
            let playerArray = {}
            let faceImageId = team?.players[playerId]?.faceImageId || 182026;
            console.log('faceImageId', faceImageId);
            let imgLink = imgUrl.replace('c000000', `c${faceImageId}`)
            let faceImg = await detectText(imgLink);
            playerArray.teamId = teamId;
            playerArray.playerId = playerId;
            playerArray.faceImageId = faceImg ? '111111' : (faceImageId == 182026) ? '111111' : faceImageId;
            playerRunsDetail.push(playerArray)
          }
        }
        // console.log(JSON.stringify(playerRunsDetail,null,2));
        if (playerRunsDetail.length > 0) {
          let bulkupdates = [];
          for (let playerRuns of playerRunsDetail) {
            bulkupdates.push({
              "updateMany": {
                "filter": {
                  "matchId": matchId,
                  [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.id`]: +playerRuns.playerId
                },
                "update": {
                  "$set": {
                    [`teams.${playerRuns.teamId}.players.${playerRuns.playerId}.faceImageId`]: +playerRuns.faceImageId,
                  }
                }
              }
            });
          }
          // console.log(JSON.stringify(bulkupdates,null,2));
          await model.matchPlayers.bulkWrite(bulkupdates).then(async data => {
            try {
              console.log("bulkoperations to be performed for all player points", data);
            } catch (error) {
              console.log("Error while updating teams players", error);
            }
          }).catch(err => {
            console.log("error while bulk updating player matchPlayers in teams collection", err)
          });
        }
      }
      return ({
        status: "success",
        message: "Credited Suddessfully"
      })
    } catch (error) {
      console.log('Catch error in checkFaceImage', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  // module.salaryCalculation = async function (matchId) {
  //   try {
  //     console.log('salaryCalculation call:');
  //     let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId })
  //     if (matchPlayers && matchPlayers?.teams) {
  //       let isUpdate = false;
  //       for (let teamId of Object.keys(matchPlayers.teams)) {
  //         let team = matchPlayers.teams[teamId];
  //         // console.log("🚀 ~ team:", team)
  //         for (let playerId of Object.keys(team.players)) {
  //           let player = team.players[playerId];
  //           if (!player.isSupportStaff) {
  //             let playersStatistics;

  //             if (player.role == "Bowler") {
  //               // console.log(player.role)
  //               let playerInfo = await model.playerInfo.findOne({ playerId: playerId, matchId: matchId });
  //               if (playerInfo) {
  //                 if (playerInfo?.playerBowling) {
  //                   playersStatistics = playerInfo?.playerBowling
  //                 } else {
  //                   playersStatistics = await getBowlingPlayerStats(playerId);
  //                   await model.playerInfo.updateOne({ playerId: playerId, matchId: matchId }, { $set: { playerBowling: playersStatistics, matchFormat: matchPlayers.matchFormat, matchId: matchId } });
  //                 }
  //               } else {
  //                 playersStatistics = await getBowlingPlayerStats(playerId);
  //                 await model.playerInfo.create({ playerId: playerId, matchId: matchId, playerBowling: playersStatistics, matchFormat: matchPlayers.matchFormat });
  //               }
  //             } else {
  //               // console.log(player.role)
  //               let playerInfo = await model.playerInfo.findOne({ playerId: playerId, matchId: matchId });
  //               if (playerInfo) {
  //                 if (playerInfo?.playerBatting) {
  //                   playersStatistics = playerInfo?.playerBatting
  //                 } else {
  //                   playersStatistics = await getBettingPlayerStats(playerId);
  //                   await model.playerInfo.updateOne({ playerId: playerId, matchId: matchId }, { $set: { playerBatting: playersStatistics, matchFormat: matchPlayers.matchFormat, matchId: matchId } });
  //                 }
  //               } else {
  //                 playersStatistics = await getBettingPlayerStats(playerId);
  //                 await model.playerInfo.create({ playerId: playerId, matchId: matchId, playerBatting: playersStatistics, matchFormat: matchPlayers.matchFormat });
  //               }
  //             }

  //             let matchType = ["ROWHEADER", "Test", "ODI", "T20", "IPL"];
  //             let index = matchType.indexOf(matchPlayers.matchFormat);

  //             if (playersStatistics) {
  //               for (let i = 0; i < playersStatistics.values?.length; i++) {
  //                 if (index !== -1) {
  //                   isUpdate = true;
  //                   if (playersStatistics.headers[1] !== "WPL") {
  //                     if (playersStatistics.values[i].values[0] === "Average" || playersStatistics.values[i].values[0] === "Avg") {
  //                       let average = parseFloat(playersStatistics.values[i].values[index]);
  //                       let credits_points;
  //                       let playerPerformance;
  //                       if (average == 0) {
  //                         credits_points = 10;
  //                         playerPerformance = 0
  //                       } else if (average > 0 && average < 20) {
  //                         credits_points = 15;
  //                         playerPerformance = 2
  //                       } else if (average >= 20 && average < 30) {
  //                         credits_points = 18;
  //                         playerPerformance = 2
  //                       } else if (average >= 30 && average < 40) {
  //                         credits_points = 20;
  //                         playerPerformance = 1
  //                       } else if (average >= 40 && average < 50) {
  //                         credits_points = 22;
  //                         playerPerformance = 1
  //                       } else if (average >= 50) {
  //                         credits_points = 25;
  //                         playerPerformance = 1
  //                       }

  //                       const filter = {
  //                         matchId: matchPlayers.matchId,
  //                         [`teams.${team.teamId}.players.${playerId}.id`]: Number(playerId)
  //                       };
  //                       // console.log("🚀 ~ module.salaryCalculation= ~ filter:", filter)
  //                       const updateDoc = {
  //                         $set: {
  //                           [`teams.${team.teamId}.players.${playerId}.credit_points`]: credits_points,
  //                           [`teams.${team.teamId}.players.${playerId}.average`]: average,
  //                           [`teams.${team.teamId}.players.${playerId}.playerPerformance`]: playerPerformance
  //                         }
  //                       };
  //                       // console.log("🚀 ~ module.salaryCalculation= ~ updateDoc:", updateDoc)
  //                       try {
  //                         const result = await model.matchPlayers.findOneAndUpdate(filter, updateDoc);
  //                       } catch (error) {
  //                         console.error("Error updating document:", error);
  //                       }
  //                     }
  //                   } else {
  //                     if (playersStatistics.values[i].values[0] === "Average" || playersStatistics.values[i].values[0] === "Avg") {
  //                       let average = parseFloat(playersStatistics.values[i].values[index]);
  //                       let credits_points;
  //                       let playerPerformance;
  //                       if (average === 0 || isNaN(average)) {
  //                         average = 0;
  //                         credits_points = Math.floor(Math.random() * 6) + 15;
  //                         playerPerformance = Math.floor(Math.random() * 3)
  //                       }else {
  //                         if (average == 0) {
  //                           credits_points = 10;
  //                           playerPerformance = 0
  //                         } else if (average > 0 && average < 20) {
  //                           credits_points = 15;
  //                           playerPerformance = 2
  //                         } else if (average >= 20 && average < 30) {
  //                           credits_points = 18;
  //                           playerPerformance = 2
  //                         } else if (average >= 30 && average < 40) {
  //                           credits_points = 20;
  //                           playerPerformance = 1
  //                         } else if (average >= 40 && average < 50) {
  //                           credits_points = 22;
  //                           playerPerformance = 1
  //                         } else if (average >= 50) {
  //                           credits_points = 25;
  //                           playerPerformance = 1
  //                         }
  //                       }

  //                       const filter = {
  //                         matchId: matchPlayers.matchId,
  //                         [`teams.${team.teamId}.players.${playerId}.id`]: Number(playerId)
  //                       };
  //                       // console.log("🚀 ~ module.salaryCalculation= ~ filter:", filter)
  //                       const updateDoc = {
  //                         $set: {
  //                           [`teams.${team.teamId}.players.${playerId}.credit_points`]: credits_points,
  //                           [`teams.${team.teamId}.players.${playerId}.average`]: average,
  //                           [`teams.${team.teamId}.players.${playerId}.playerPerformance`]: playerPerformance
  //                         }
  //                       };
  //                       // console.log("🚀 ~ module.salaryCalculation= ~ updateDoc:", updateDoc)
  //                       try {
  //                         const result = await model.matchPlayers.findOneAndUpdate(filter, updateDoc);
  //                       } catch (error) {
  //                         console.error("Error updating document:", error);
  //                       }
  //                     }
  //                   }
  //                 }
  //               }
  //             }
  //           }
  //         }
  //       }
  //       if (isUpdate) {
  //         await model.matchPlayers.findOneAndUpdate({ matchId: matchPlayers.matchId }, { isCredit: true });
  //       }
  //     }
  //   } catch (error) {
  //     console.log('Catch error in salaryCalculation', error);
  //     res.status(error?.response?.data?.error?.http_status_code || 400).send({
  //       status: "error",
  //       message: "Something went wrong!"
  //     })
  //   }
  // } // credit points create by api

  module.playerStatusUpdate = async function (matchId, tossData) {
    try {
      console.log('playerStatusUpdate call:', tossData);
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId, isToss: false });
      if (matchPlayers && matchPlayers?.teams) {
        let isUpdate = false;
        const bulkupdates = [];
        for (let teamId of Object.keys(matchPlayers.teams)) {
          let team = matchPlayers.teams[teamId];
          // console.log("🚀 ~ team:", team)
          let playerStatus = tossData.decision == 'Bowling' ? 2 : 1;
          playerStatus = tossData?.tossWinnerId == teamId ? playerStatus : playerStatus == 1 ? 2 : 1;
          for (let playerId of Object.keys(team.players)) {
            //Generate bulkupdate query
            bulkupdates.push({
              "updateMany": {
                "filter": {
                  "matchId": matchId,
                  [`teams.${teamId}.players.${playerId}.id`]: +playerId
                },
                "update": { "$set": { [`teams.${teamId}.players.${playerId}.playerStatus`]: playerStatus } }
              }
            });
          }
        }
        console.log("bulkoperations to be performed for all players playerStatus", bulkupdates.length);
        if (bulkupdates.length > 0) {
          await model.matchPlayers.bulkWrite(bulkupdates).then(async data => {
            try {
              isUpdate = true;
              console.log("bulkoperations to be performed for all player points", data);
            } catch (error) {
              console.error("Error while updating teams players", error);
            }
          }).catch(err => {
            console.error("error while bulk updating player matchPlayers in teams collection", err)
          });
          if (isUpdate) {
            await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { isToss: true });
          }
        }
      }
    } catch (error) {
      console.log('Catch error in playerStatusUpdate', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.playerPointsResetExm = async function (req, res) {
    try {
      // let matchIds = [];
      // let matchPlayers = await model.matchPlayers.find({ type: { $nin: ['upcoming', 'live'] } });
      // for (let j = 0; j < matchPlayers.length; j++) {
      //   matchIds.push(matchPlayers[j].matchId)
      // }
      // console.log('matchIds', matchIds);
      // for (let matchId of matchIds) {
      let matchId = 115111;
      let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchId })
      console.log('isMatch?.data?.isMatchComplete', isMatch?.data?.isMatchComplete);
      if (isMatch && isMatch?.data?.isMatchComplete) {
        if (isMatch?.data?.scoreCard.length >= 2) {
          let scoreCards = isMatch?.data.scoreCard;
          module.playersPointsReset(matchId, scoreCards, true, true);
        }
      }
      // }
      return res.status(200).send({
        status: "success",
        message: "Players last matches update successfully",
        data: null
      })
    } catch (error) {
      console.log('Catch error in playerPointsResetExm:', error);
      return res.status(200).send({
        status: "error",
        message: "Fantasy data not found.",
        data: null
      })
    }
  }


  // module.winningPrizeDistribution = async function (matchId) {
  //   try {
  //     // matchId =87878;
  //     console.log('winningPrizeDistribution matchId', matchId);
  //     let participants = await model.contestParticipants.find({ match_id: matchId }).sort({ rank: 1 });
  //     console.log('participants', participants.length);
  //     let winnerData = [];
  //     let sameDate = false;
  //     for (let j = 0; j < participants.length; j++) {
  //       let itemData = {};
  //       let userData = {};
  //       itemData.contest_id = participants[j].contest_id;
  //       for (let n = 0; n < winnerData.length; n++) {
  //         console.log(winnerData[n].contest_id, itemData.contest_id)
  //         if (winnerData[n].contest_id.toString() == itemData.contest_id.toString()) {
  //           userData.user_id = participants[j].user_id;
  //           userData.rank = participants[j].rank;
  //           winnerData[n].users.push(userData);
  //           sameDate = true;
  //           break;
  //         } else {
  //           sameDate = false;
  //         }
  //       }
  //       if (!sameDate) {
  //         userData.user_id = participants[j].user_id;
  //         userData.rank = participants[j].rank;
  //         itemData['users'] = [userData];
  //         itemData.contest_id = participants[j].contest_id;
  //         itemData.auto_prize_breakdowns = participants[j].auto_prize_breakdowns;
  //         winnerData.push(itemData);
  //       }
  //     }
  //     // console.log('winnerData',JSON.stringify(winnerData,null,2))
  //     let winningPrize = [];
  //     for (let i = 0; i < winnerData.length; i++) {
  //       let users = winnerData[i].users;
  //       let usersLength = users.length;
  //       if (usersLength > 0) {
  //         let participant = {};
  //         participant.contest_id = winnerData[i].contest_id;
  //         participant.users = [];
  //         for (let j = 0; j < winnerData[i].auto_prize_breakdowns.length; j++) {
  //           let user = {};
  //           let from = Number(winnerData[i].auto_prize_breakdowns[j].range.from);
  //           let to = Number(winnerData[i].auto_prize_breakdowns[j].range.to);
  //           if (from == to) {
  //             user = {}
  //             user.user_id = users[j].user_id;
  //             user.rank = users[j].rank;
  //             user.prize = Number(winnerData[i].auto_prize_breakdowns[j].price);
  //             participant.users.push(user)
  //           } else {
  //             for (let k = from - 1; k < to; k++) {
  //               user = {}
  //               user.user_id = users[k].user_id;
  //               user.rank = users[k].rank;
  //               user.prize = Number(winnerData[i].auto_prize_breakdowns[j].price);
  //               participant.users.push(user)
  //               if (usersLength - 1 == k) {
  //                 break;
  //               }
  //             }
  //           }
  //           if (usersLength - 1 == j) {
  //             break;
  //           }
  //         }
  //         winningPrize.push(participant)
  //       }
  //     }
  //     // console.log('winningPrize',JSON.stringify(winningPrize,null,2))
  //     let usersArr = []
  //     for (let h = 0; h < winningPrize.length; h++) {
  //       let users = winningPrize[h].users;
  //       let usersLength = users.length;
  //       if (usersLength > 0) {
  //         let participant = {};
  //         participant.contest_id = winningPrize[h].contest_id;
  //         participant.users = [];
  //         for (let i = 0; i < users.length; i++) {
  //           let userObj = {}
  //           let userLength = users.filter((v) => (v.rank === users[i].rank)).length
  //           if (userLength > 1) {
  //             // let total=0;
  //             // for(let j=0; j<users.length; j++){
  //             //   console.log(users[j].rank, users[i].rank)
  //             //   if(users[j].rank == users[i].rank){
  //             //     total += users[j].prize
  //             //   }
  //             // }
  //             let total = users.reduce((acc, user) => {
  //               if (users[i].rank == user.rank) {
  //                 return acc += user.prize
  //               } else {
  //                 return acc
  //               }
  //             }, 0)
  //             userObj.prize = total / userLength;
  //           } else {
  //             userObj.prize = users[i].prize;
  //           }
  //           userObj.user_id = users[i].user_id;
  //           userObj.rank = users[i].rank;
  //           participant.users.push(userObj)
  //         }
  //         usersArr.push(participant)
  //       }
  //     }
  //     // console.log('winningPrize',JSON.stringify(usersArr,null,2))
  //     for (let m = 0; m < usersArr.length; m++) {
  //       let users = usersArr[m].users;
  //       let contest_id = usersArr[m].contest_id;
  //       for (let n = 0; n < users.length; n++) {
  //         let userData = await model.user.findByIdAndUpdate(users[n].user_id, {
  //           $inc: { wallet: users[n].prize, winnings: users[n].prize }
  //         });
  //         // console.log("🚀 ~ userData:", userData)
  //         if (userData) {
  //           await model.contestParticipants.findOneAndUpdate(
  //             {
  //               contest_id: contest_id,
  //               user_id: users[n].user_id,
  //               rank: users[n].rank,
  //               match_id: matchId
  //             },
  //             {
  //               $set: {
  //                 win_prize: users[n].prize
  //               }
  //             }, { new: true });
  //           let contestDetails = await model.contest.findOne({ _id: contest_id });

  //           await model.transaction.create({
  //             user_id: userData._id,
  //             amount: users[n].prize,
  //             action: "Credit",
  //             // transaction_id: Math.floor(1000 + Math.random() * 9000),
  //             transaction_id: await helper.generateTransactionID(),
  //             status: "Successful",
  //             contest_id: contest_id,
  //             message: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}.`
  //           })
  //           if (userData?.notificationEnabled) {
  //             await model.notification.create({
  //               title: "Won Prize",
  //               message: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}`,
  //               receiver: {
  //                 role: "user",
  //                 id: userData._id
  //               },
  //               extraData: {
  //                 redirect: "Won Prize"
  //               }
  //             })
  //             if (userData?.fcmToken) {
  //               const message = {
  //                 notification: {
  //                   title: "Won Prize",
  //                   body: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}.`,
  //                 },
  //                 token: userData.fcmToken, // Ensure this is valid
  //               };

  //               try {
  //                 await admin.messaging().send(message);
  //                 console.log(`Notification sent successfully to user ${userData._id}`);
  //               } catch (error) {
  //                 console.error("Error sending notification:", error);
  //               }
  //             } else {
  //               console.log(`User ${userData._id} does not have a valid FCM token`);
  //             }
  //           }
  //         }
  //       }
  //     }
  //     return { status: 'success' };
  //   } catch (error) {
  //     console.log('catch error in winningPrizeDistribution', error);
  //     return { status: 'fail' };
  //   }
  // }

  module.winningPrizeDistribution = async function (matchId) {
    try {
      console.log('winningPrizeDistribution matchId', matchId);

      // Fetch all participants at once and sort by rank
      const participants = await model.contestParticipants.find({ match_id: matchId }).sort({ rank: 1 });
      console.log('participants', participants.length);

      // Group participants by contest_id
      const winnerData = participants.reduce((acc, participant) => {
        const existingContest = acc.find(item => item.contest_id.toString() === participant.contest_id.toString());

        const userData = {
          user_id: participant.user_id,
          rank: participant.rank,
          id: participant._id
        };

        if (existingContest) {
          existingContest.users.push(userData);
        } else {
          acc.push({
            contest_id: participant.contest_id,
            users: [userData],
            auto_prize_breakdowns: participant.auto_prize_breakdowns
          });
        }
        return acc;
      }, []);

      // Calculate winning prizes
      const winningPrize = winnerData.map(contest => {
        const { contest_id, users, auto_prize_breakdowns } = contest;
        const participant = { contest_id, users: [] };

        for (let j = 0; j < auto_prize_breakdowns.length && j < users.length; j++) {
          const { from, to } = auto_prize_breakdowns[j].range;
          const price = Number(auto_prize_breakdowns[j].price);
          const fromNum = Number(from);
          const toNum = Number(to);

          if (fromNum === toNum) {
            if (users[j]) {
              participant.users.push({
                user_id: users[j].user_id,
                rank: users[j].rank,
                id: users[j].id,
                prize: price
              });
            }
          } else {
            const end = Math.min(toNum, users.length);
            for (let k = fromNum - 1; k < end; k++) {
              if (users[k]) {
                participant.users.push({
                  user_id: users[k].user_id,
                  rank: users[k].rank,
                  id: users[k].id,
                  prize: price
                });
              }
            }
          }
        }
        return participant;
      });

      // Calculate average prize for users with same rank
      const usersArr = winningPrize.map(contest => {
        const { contest_id, users } = contest;
        const rankGroups = {};

        // Group users by rank
        users.forEach(user => {
          if (!rankGroups[user.rank]) {
            rankGroups[user.rank] = [];
          }
          rankGroups[user.rank].push(user);
        });

        // Calculate average prize for each rank group
        const processedUsers = Object.values(rankGroups).flatMap(group => {
          if (group.length > 1) {
            const total = group.reduce((sum, user) => sum + user.prize, 0);
            const avgPrize = total / group.length;
            return group.map(user => ({
              ...user,
              prize: avgPrize
            }));
          }
          return group;
        });

        return {
          contest_id,
          users: processedUsers
        };
      });

      // Process all updates in parallel
      await Promise.all(usersArr.map(async contest => {
        const { contest_id, users } = contest;
        const contestDetails = await model.contest.findOne({ _id: contest_id }, { contest_name: 1, contest_size: 1, contest_category: 1, joinCount: 1 });
        let contest_name = contestDetails.contest_size > 2 ? contestDetails.contest_name : contestDetails.contest_category;
        await Promise.all(users.map(async user => {
          // Update user wallet
          const userData = await model.user.findByIdAndUpdate(user.user_id, {
            $inc: { wallet: user.prize, winnings: user.prize }
          });

          if (userData) {
            // Update participant record
            await model.contestParticipants.updateOne(
              {
                _id: user.id,
                // contest_id,
                // user_id: user.user_id,
                // rank: user.rank,
                // match_id: matchId
              },
              { $set: { win_prize: user.prize } }
            );

            // Create transaction
            const transactionPromise = model.transaction.create({
              user_id: userData._id,
              amount: user.prize,
              action: "Credit",
              transaction_id: await helper.generateTransactionID(),
              status: "Successful",
              contest_id,
              message: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`
            });

            // Handle notifications if enabled

            const notificationPromise = model.notification.create({
              title: "Won Prize",
              message: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`,
              receiver: {
                role: "user",
                id: userData._id
              },
              extraData: {
                redirect: "Won Prize"
              }
            });
            if (userData?.notificationEnabled) {
              if (userData?.fcmToken) {
                const message = {
                  notification: {
                    title: "Won Prize",
                    // body: `You won ${user.prize} by rank ${user.rank} in ${contest_name}.`,
                    body: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`,
                  },
                  token: userData.fcmToken,
                };

                const fcmPromise = admin.messaging().send(message)
                  .then(() => console.log(`Notification sent successfully to user ${userData._id}`))
                  .catch(error => console.error("Error sending notification:", error));

                await Promise.all([transactionPromise, notificationPromise, fcmPromise]);
              } else {
                console.log(`User ${userData._id} does not have a valid FCM token`);
                await Promise.all([transactionPromise, notificationPromise]);
              }
            } else {
              await transactionPromise;
            }
          }
        }));
      }));

      return { status: 'success' };
    } catch (error) {
      console.log('catch error in winningPrizeDistribution', error);
      return { status: 'fail' };
    }
  };

  // module.winningPrizeDistributionManual = async function (req,res) {
  //   try {
  //     let matchId = 115111;
  //     console.log('winningPrizeDistributionManual matchId', matchId);
  //       // Fetch all participants at once and sort by rank
  //       const participants = await model.contestParticipants.find({ match_id: matchId }).sort({ rank: 1 });
  //       console.log('participants', participants.length);

  //       // Group participants by contest_id
  //       const winnerData = participants.reduce((acc, participant) => {
  //           const existingContest = acc.find(item => item.contest_id.toString() === participant.contest_id.toString());

  //           const userData = {
  //               user_id: participant.user_id,
  //               rank: participant.rank
  //           };

  //           if (existingContest) {
  //               existingContest.users.push(userData);
  //           } else {
  //               acc.push({
  //                   contest_id: participant.contest_id,
  //                   users: [userData],
  //                   auto_prize_breakdowns: participant.auto_prize_breakdowns
  //               });
  //           }
  //           return acc;
  //       }, []);
  //       console.log('winnerData',winnerData);
  //       // Calculate winning prizes
  //       const winningPrize = winnerData.map(contest => {
  //           const { contest_id, users, auto_prize_breakdowns } = contest;
  //           const participant = { contest_id, users: [] };

  //           for (let j = 0; j < auto_prize_breakdowns.length && j < users.length; j++) {
  //               const { from, to } = auto_prize_breakdowns[j].range;
  //               const price = Number(auto_prize_breakdowns[j].price);
  //               const fromNum = Number(from);
  //               const toNum = Number(to);

  //               if (fromNum === toNum) {
  //                   if (users[j]) {
  //                       participant.users.push({
  //                           user_id: users[j].user_id,
  //                           rank: users[j].rank,
  //                           prize: price
  //                       });
  //                   }
  //               } else {
  //                   const end = Math.min(toNum, users.length);
  //                   for (let k = fromNum - 1; k < end; k++) {
  //                       if (users[k]) {
  //                           participant.users.push({
  //                               user_id: users[k].user_id,
  //                               rank: users[k].rank,
  //                               prize: price
  //                           });
  //                       }
  //                   }
  //               }
  //           }
  //           return participant;
  //       });
  //       console.log('winningPrize',winningPrize);
  //       // Calculate average prize for users with same rank
  //       const usersArr = winningPrize.map(contest => {
  //           const { contest_id, users } = contest;
  //           const rankGroups = {};

  //           // Group users by rank
  //           users.forEach(user => {
  //               if (!rankGroups[user.rank]) {
  //                   rankGroups[user.rank] = [];
  //               }
  //               rankGroups[user.rank].push(user);
  //           });

  //           // Calculate average prize for each rank group
  //           const processedUsers = Object.values(rankGroups).flatMap(group => {
  //               if (group.length > 1) {
  //                   const total = group.reduce((sum, user) => sum + user.prize, 0);
  //                   const avgPrize = total / group.length;
  //                   return group.map(user => ({
  //                       ...user,
  //                       prize: avgPrize
  //                   }));
  //               }
  //               return group;
  //           });

  //           return {
  //               contest_id,
  //               users: processedUsers
  //           };
  //       });
  //       console.log('usersArr',usersArr);
  //       // Process all updates in parallel
  //       await Promise.all(usersArr.map(async contest => {
  //           const { contest_id, users } = contest;
  //           const contestDetails = await model.contest.findOne({ _id: contest_id });

  //           await Promise.all(users.map(async user => {
  //               // Update user wallet
  //               const userData = await model.user.findByIdAndUpdate(user.user_id, {
  //                   $inc: { wallet: user.prize, winnings: user.prize }
  //               });

  //               if (userData) {
  //                   // Update participant record
  //                   await model.contestParticipants.findOneAndUpdate(
  //                       {
  //                           contest_id,
  //                           user_id: user.user_id,
  //                           rank: user.rank,
  //                           match_id: matchId
  //                       },
  //                       { $set: { win_prize: user.prize } },
  //                       { new: true }
  //                   );

  //                   // Create transaction
  //                   const transactionPromise = model.transaction.create({
  //                       user_id: userData._id,
  //                       amount: user.prize,
  //                       action: "Credit",
  //                       transaction_id: await helper.generateTransactionID(),
  //                       status: "Successful",
  //                       contest_id,
  //                       message: `You won ${user.prize} by rank ${user.rank} in ${contestDetails?.contest_name}.`
  //                   });

  //                   // Handle notifications if enabled
  //                   if (userData?.notificationEnabled) {
  //                       const notificationPromise = model.notification.create({
  //                           title: "Won Prize",
  //                           message: `You won ${user.prize} by rank ${user.rank} in ${contestDetails?.contest_name}`,
  //                           receiver: {
  //                               role: "user",
  //                               id: userData._id
  //                           },
  //                           extraData: {
  //                               redirect: "Won Prize"
  //                           }
  //                       });

  //                       if (userData?.fcmToken) {
  //                           const message = {
  //                               notification: {
  //                                   title: "Won Prize",
  //                                   body: `You won ${user.prize} by rank ${user.rank} in ${contestDetails?.contest_name}.`,
  //                               },
  //                               token: userData.fcmToken,
  //                           };

  //                           const fcmPromise = admin.messaging().send(message)
  //                               .then(() => console.log(`Notification sent successfully to user ${userData._id}`))
  //                               .catch(error => console.error("Error sending notification:", error));

  //                           await Promise.all([transactionPromise, notificationPromise, fcmPromise]);
  //                       } else {
  //                           console.log(`User ${userData._id} does not have a valid FCM token`);
  //                           await Promise.all([transactionPromise, notificationPromise]);
  //                       }
  //                   } else {
  //                       await transactionPromise;
  //                   }
  //               }
  //           }));
  //       }));

  //       // return { status: 'success' };
  //       return res.status(200).send({
  //         status: "success",
  //         message: "Players winningPrizeDestribution successfully",
  //         data: null
  //       })
  //   } catch (error) {
  //       console.log('catch error in winningPrizeDistribution', error);
  //       // return { status: 'fail' };
  //       return res.status(200).send({
  //         status: "error",
  //         message: "Something went wrong",
  //         data: null
  //       })
  //   }
  // };

  module.winningPrizeDistributionManual = async function (req, res) {
    try {
      let matchId = 115167;
      console.log('winningPrizeDistribution matchId', matchId);
      let participants = await model.contestParticipants.find({ match_id: matchId }, { contest_id: 1, user_id: 1, rank: 1, match_id: 1, player_list: 1, auto_prize_breakdowns: 1 }).sort({ rank: 1 });
      // console.log('participants', JSON.stringify(participants,null,2));
      let winnerData = [];
      let sameDate = false;
      for (let j = 0; j < participants.length; j++) {
        let itemData = {};
        let userData = {};
        itemData.contest_id = participants[j].contest_id;
        for (let n = 0; n < winnerData.length; n++) {
          console.log(winnerData[n].contest_id, itemData.contest_id)
          if (winnerData[n].contest_id.toString() == itemData.contest_id.toString()) {
            userData.user_id = participants[j].user_id;
            userData.rank = participants[j].rank;
            userData.id = participants[j]._id;
            winnerData[n].users.push(userData);
            sameDate = true;
            break;
          } else {
            sameDate = false;
          }
        }
        if (!sameDate) {
          userData.user_id = participants[j].user_id;
          userData.rank = participants[j].rank;
          userData.id = participants[j]._id;
          itemData['users'] = [userData];
          itemData.contest_id = participants[j].contest_id;
          itemData.auto_prize_breakdowns = participants[j].auto_prize_breakdowns;
          winnerData.push(itemData);
        }
      }
      // console.log('winnerData',JSON.stringify(winnerData,null,2))
      let winningPrize = [];
      for (let i = 0; i < winnerData.length; i++) {
        let users = winnerData[i].users;
        let usersLength = users.length;
        if (usersLength > 0) {
          let participant = {};
          participant.contest_id = winnerData[i].contest_id;
          participant.users = [];
          for (let j = 0; j < winnerData[i].auto_prize_breakdowns.length; j++) {
            let user = {};
            let from = +winnerData[i].auto_prize_breakdowns[j].range.from;
            let to = +winnerData[i].auto_prize_breakdowns[j].range.to;
            if (from == to) {
              user = {}
              user.user_id = users[j].user_id;
              user.rank = users[j].rank;
              user.id = users[j].id;
              user.prize = +winnerData[i].auto_prize_breakdowns[j].price;
              participant.users.push(user)
            } else {
              for (let k = from - 1; k < to; k++) {
                user = {}
                user.user_id = users[k].user_id;
                user.rank = users[k].rank;
                user.id = users[k].id;
                user.prize = +winnerData[i].auto_prize_breakdowns[j].price;
                participant.users.push(user)
                if (usersLength - 1 == k) {
                  break;
                }
              }
            }
            if (usersLength - 1 == j) {
              break;
            }
          }
          winningPrize.push(participant)
        }
      }
      // console.log('winningPrize',JSON.stringify(winningPrize,null,2))
      let usersArr = []
      for (let h = 0; h < winningPrize.length; h++) {
        let users = winningPrize[h].users;
        let usersLength = users.length;
        if (usersLength > 0) {
          let participant = {};
          participant.contest_id = winningPrize[h].contest_id;
          participant.users = [];
          for (let i = 0; i < users.length; i++) {
            let userObj = {}
            let userLength = users.filter((v) => (v.rank === users[i].rank)).length
            if (userLength > 1) {
              let total = users.reduce((acc, user) => {
                if (users[i].rank == user.rank) {
                  return acc += user.prize
                } else {
                  return acc
                }
              }, 0)
              userObj.prize = total / userLength;
            } else {
              userObj.prize = users[i].prize;
            }
            userObj.user_id = users[i].user_id;
            userObj.rank = users[i].rank;
            userObj.id = users[i].id;
            participant.users.push(userObj)
          }
          usersArr.push(participant)
        }
      }
      console.log('winningPrize', JSON.stringify(usersArr, null, 2))
      for (let m = 0; m < usersArr.length; m++) {
        let users = usersArr[m].users;
        let contest_id = usersArr[m].contest_id;
        for (let n = 0; n < users.length; n++) {
          // let userData = await model.user.findByIdAndUpdate(users[n].user_id, {
          //   $inc: { wallet: users[n].prize, winnings: users[n].prize }
          // });
          let userData = await model.user.findOne({ _id: users[n].user_id });
          console.log("🚀 ~ userData:", contest_id, users[n].user_id, users[n].rank, matchId, users[n].prize);
          if (userData) {
            await model.contestParticipants.updateOne(
              {
                _id: users[n].id
                // contest_id: contest_id,
                // user_id: users[n].user_id,
                // rank: users[n].rank,
                // match_id: matchId
              },
              {
                $set: {
                  win_prize: users[n].prize
                }
              });
            // let contestDetails = await model.contest.findOne({ _id: contest_id });

            // await model.transaction.create({
            //   user_id: userData._id,
            //   amount: users[n].prize,
            //   action: "Credit",
            //   // transaction_id: Math.floor(1000 + Math.random() * 9000),
            //   transaction_id: await helper.generateTransactionID(),
            //   status: "Successful",
            //   contest_id: contest_id,
            //   message: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}.`
            // })
            // if (userData?.notificationEnabled) {
            //   await model.notification.create({
            //     title: "Won Prize",
            //     message: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}`,
            //     receiver: {
            //       role: "user",
            //       id: userData._id
            //     },
            //     extraData: {
            //       redirect: "Won Prize"
            //     }
            //   })
            //   if (userData?.fcmToken) {
            //     const message = {
            //       notification: {
            //         title: "Won Prize",
            //         body: `You won ${users[n].prize} by rank ${users[n].rank} in ${contestDetails?.contest_name}.`,
            //       },
            //       token: userData.fcmToken, // Ensure this is valid
            //     };

            //     try {
            //       await admin.messaging().send(message);
            //       console.log(`Notification sent successfully to user ${userData._id}`);
            //     } catch (error) {
            //       console.error("Error sending notification:", error);
            //     }
            //   } else {
            //     console.log(`User ${userData._id} does not have a valid FCM token`);
            //   }
            // }
          }
        }
      }
      // return { status: 'success' };
      return res.status(200).send({
        status: "success",
        message: "Winning Prize Distribution Successfully",
        data: null
      })
    } catch (error) {
      console.log('catch error in winningPrizeDistribution', error);
      // return { status: 'fail' };
      return res.status(400).send({
        status: "error",
        message: "Something went wrong",
        data: null
      })
    }
  };

  // module.winningPointsUpdateOnMonkeyPicks = async function (req,res) {
  //   try {
  //       console.log('winningPointsUpdateOnMonkeyPicks matchId');
  //       // let {matchId} = req.body;
  //       let matchData = await model.matchesList.findOne({ matchFormat:'T20',"data.matchInfo.seriesName":"Indian Premier League 2025", type:{$ne:'recent'} }).sort({ matchId: 1 });
  //       console.log('matchData',matchData?.data?.matchInfo?.endDate);

  //       const endDate = moment(Number(matchData?.data?.matchInfo?.endDate)).valueOf();
  //       const currentTime = moment().valueOf();
  //       if(currentTime > endDate){
  //         let matchId = matchData?.matchId;
  //         let commentariesData = await model.commentaries.findOne({ matchId: matchId });
  //         let winnerTeamId = commentariesData?.data?.matchHeader?.result?.winningteamId;
  //         if(winnerTeamId){
  //           const userPicks = await model.userPicks.find({});
  //           for (const userPick of userPicks) {
  //             let uId = userPick.user_id;
  //             let picks_list = userPick.picks_list;
  //             let selectedPick = picks_list?.find(pick => pick.matchId === matchId);
  //             if (selectedPick) {
  //               let selectedTeam =
  //                 selectedPick.team1.selected ? selectedPick.team1 :
  //                 selectedPick.team2.selected ? selectedPick.team2 :
  //                 null;
  //               if (selectedTeam) {
  //                 if (selectedTeam.teamId === winnerTeamId) {
  //                   await model.picksParticipant.updateMany({ user_id: uId }, { $inc: { points: 10, wonCount: 1 } });
  //                   const index = picks_list?.findIndex(item => item.matchId === matchId);
  //                   if(index !== -1){
  //                     if(picks_list[index].team1.selected && picks_list[index].team1.teamId === winnerTeamId){
  //                       picks_list[index].team1.isWon = true;
  //                       picks_list[index].team2.isLost = true;
  //                     }else if(picks_list[index].team2.selected && picks_list[index].team2.teamId === winnerTeamId){
  //                       picks_list[index].team2.isWon = true;
  //                       picks_list[index].team1.isLost = true;
  //                     }
  //                   }
  //                   await model.userPicks.updateOne({ user_id: uId }, { $set: { picks_list: picks_list } });
  //                 }else{
  //                   await model.picksParticipant.updateMany({ user_id: uId }, { $inc: { lostCount: 1 } });
  //                   const index = picks_list?.findIndex(item => item.matchId === matchId);
  //                   if(index !== -1){
  //                     if(picks_list[index].team1.teamId === winnerTeamId){
  //                       picks_list[index].team1.isWon = true;
  //                       picks_list[index].team2.isLost = true;
  //                     }else if(picks_list[index].team2.teamId === winnerTeamId){
  //                       picks_list[index].team2.isWon = true;
  //                       picks_list[index].team1.isLost = true;
  //                     }
  //                     await model.userPicks.updateOne({ user_id: uId }, { $set: { picks_list: picks_list } });
  //                   }
  //                 }
  //               }
  //             }
  //           }
  //         }

  //         // Type wise rank set: For each type ('public', 'private'), assign sequential ranks based on sorted points (descending), handling ties.
  //         const types = ['public', 'private'];
  //         const bulkWritePointUpdateOperations = [];
  //         for (let type of types) {
  //           const picksParticipant = await model.picksParticipant.find({ type: type });
  //           let Ids = [...new Set(picksParticipant.map(item => item.picks_id?.toString()))];

  //           for(let i = 0; i < Ids.length; i++){
  //             let result = await model.picksParticipant.find({ picks_id: Ids[i], type: type }).sort({ points: -1 });
  //             let currentRank = 1;
  //             let lastPoints = null;
  //             let actualRank = 1;

  //             result.forEach((contest, idx) => {
  //               // If same points as before, maintain rank, else set new rank
  //               if (lastPoints !== null && contest.points === lastPoints) {
  //                 // actualRank remains the same for ties
  //               } else {
  //                 actualRank = currentRank;
  //               }
  //               bulkWritePointUpdateOperations.push({
  //                 updateOne: {
  //                   filter: { _id: contest._id, type: contest.type },
  //                   update: {
  //                     $set: {
  //                       rank: actualRank
  //                     }
  //                   }
  //                 }
  //               });
  //               lastPoints = contest.points;
  //               currentRank++;
  //             });
  //           }
  //         }

  //         console.log("Total update queries in bulk update total points and ranks generated", bulkWritePointUpdateOperations.length);

  //         // Execute bulkWrite operations in batches
  //         const batchSize = 1000; // Adjust batch size as needed
  //         const totalOperations = bulkWritePointUpdateOperations.length;
  //         const promiseArray = [];
  //         for (let i = 0; i < totalOperations; i += batchSize) {
  //           const batchOperations = bulkWritePointUpdateOperations.slice(i, i + batchSize);
  //           promiseArray.push(model.picksParticipant.bulkWrite(batchOperations, { ordered: false }))
  //         }

  //         Promise.all(promiseArray).then(result => {
  //           console.log("Result of Points and rank update", result);
  //         }).catch(err => {
  //           console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
  //         })
  //         await model.matchesList.updateOne({ matchId: matchId }, { $set: { type: "recent" } });
  //         let matchListCount = await model.matchesList.countDocuments({ matchFormat:'T20',"data.matchInfo.seriesName":"Indian Premier League 2025", type:{$ne:'recent'} });
  //         if(matchListCount === 0){
  //           await module.monkeyPicksWinningPrizeDistribution();
  //         }
  //         return { status: 'success' };
  //         // return res.status(200).send({
  //         //   status: "success",
  //         //   message: "User winningPointsUpdateOnMonkeyPicks successfully",
  //         //   data: null
  //         // })
  //       }else{
  //         return { status: 'success' };
  //         // return res.status(200).send({
  //         //   status: "success",
  //         //   message: "User winningPointsUpdateOnMonkeyPicks successfully",
  //         //   data: null
  //         // })
  //       }
  //   } catch (error) {
  //       console.log('catch error in winningPointsUpdateOnMonkeyPicks', error);
  //       return { status: 'fail' };
  //       // return res.status(200).send({
  //       //   status: "fail",
  //       //   message: "Something went wrong",
  //       //   data: null
  //       // })
  //   }
  // };

  module.winningPointsUpdateOnMonkeyPicks = async function (matchId = null) {
    try {
      console.log("winningPointsUpdateOnMonkeyPicks started");
      let setting = global.setting;
      if (!setting) return { status: 'fail', message: 'Settings not configured', data: null };
      let query = { matchFormat: setting.matchFormat, "data.matchInfo.seriesName": setting.seriesName, type: { $ne: "recent" } }
      // 1️⃣ Fetch the next pending match
      const matchData = matchId ? await model.matchesList.findOne({ matchId: matchId }) : await model.matchesList.findOne(query).sort({ matchId: 1 });
      if (!matchData) {
        return { status: "fail", message: "No match found" };
        // return res.status(200).send({
        //   status: "fail",
        //   message: "No match found",
        //   data: null
        // })
      }
      const seriesId = matchData.data.matchInfo.seriesId;
      matchId = matchId || matchData.matchId;
      console.log('matchId', matchId);
      const endDate = Number(matchData?.data?.matchInfo?.endDate);
      const currentTime = Date.now();
      if (currentTime <= endDate) {
        console.log('if currentTime <= endDate', currentTime, endDate);
        return { status: "success" };
        // return res.status(200).send({
        //   status: "success",
        //   message: "User winningPointsUpdateOnMonkeyPicks successfully",
        //   data: null
        // })
      }
      console.log('else currentTime > endDate', currentTime, endDate);
      // 2️⃣ Get winning team
      const commentariesData = await model.commentaries.findOne({ matchId });
      const winnerTeamId = commentariesData?.data?.matchHeader?.result?.winningteamId || commentariesData?.data?.matchHeader?.tossResults?.tossWinnerId || commentariesData?.data?.matchHeader?.winningteamid;
      // const winnerTeamId = commentariesData?.data?.matchHeader?.result?.winningteamId;
      console.log('winnerTeamId', winnerTeamId);
      if (!winnerTeamId) {
        await model.matchesList.updateOne({ matchId }, { $set: { type: "recent" } });
        return { status: "success" };
        // return res.status(200).send({
        //   status: "success",
        //   message: "User winningPointsUpdateOnMonkeyPicks successfully",
        //   data: null
        // })
      }

      // 3️⃣ Fetch all user picks once
      const userPicksList = await model.userPicks.find({ seriesId: seriesId });
      const picksParticipantBulkOps = [];
      const userPicksBulkOps = [];

      // 4️⃣ Process user picks in memory
      for (const userPick of userPicksList) {
        const { user_id, picks_list } = userPick;
        const pickIndex = picks_list.findIndex(p => p.matchId === matchId);
        if (pickIndex === -1) continue;

        const pick = picks_list[pickIndex];
        const selectedTeam = pick.team1.selected ? pick.team1 : pick.team2.selected ? pick.team2 : null;
        if (!selectedTeam) continue;

        const isWinner = selectedTeam.teamId === winnerTeamId;
        const update = isWinner
          ? { $inc: { points: 10, wonCount: 1 } }
          : { $inc: { lostCount: 1 } };

        // Update team status in picks_list
        if (pick.team1.teamId === winnerTeamId) {
          pick.team1.isWon = true;
          pick.team2.isLost = true;
        } else if (pick.team2.teamId === winnerTeamId) {
          pick.team2.isWon = true;
          pick.team1.isLost = true;
        }

        // Queue bulk operations
        picksParticipantBulkOps.push({
          updateMany: {
            filter: { user_id, seriesId: seriesId },
            update,
          },
        });

        userPicksBulkOps.push({
          updateOne: {
            filter: { user_id, seriesId: seriesId },
            update: { $set: { picks_list } },
          },
        });
      }

      // 5️⃣ Execute bulk updates (faster than looped updates)
      if (picksParticipantBulkOps.length)
        await model.picksParticipant.bulkWrite(picksParticipantBulkOps, { ordered: false });

      if (userPicksBulkOps.length)
        await model.userPicks.bulkWrite(userPicksBulkOps, { ordered: false });

      // 6️⃣ Rank update (type-wise)
      const types = ["public", "private"];
      const bulkRankOps = [];

      for (const type of types) {
        const picksParticipants = await model.picksParticipant.find({ type, seriesId: seriesId });
        const contestIds = [...new Set(picksParticipants.map(p => p.picks_id?.toString()))];

        for (const contestId of contestIds) {
          const sorted = await model.picksParticipant
            .find({ picks_id: contestId, type, seriesId: seriesId })
            .sort({ points: -1 });

          let currentRank = 1, lastPoints = null, actualRank = 1;
          for (const participant of sorted) {
            if (lastPoints !== participant.points) actualRank = currentRank;
            bulkRankOps.push({
              updateOne: {
                filter: { _id: participant._id },
                update: { $set: { rank: actualRank } },
              },
            });
            lastPoints = participant.points;
            currentRank++;
          }
        }
      }

      if (bulkRankOps.length)
        await model.picksParticipant.bulkWrite(bulkRankOps, { ordered: false });

      // 7️⃣ Update match status & trigger prize distribution if last match
      await model.matchesList.updateOne({ matchId }, { $set: { type: "recent" } });

      const nextMatchData = await model.matchesList.find(query).sort({ matchId: 1 }).limit(2);
      console.log('nextMatchData?.length', nextMatchData?.length);
      if ([2].includes(nextMatchData?.length)) {
        const nextMatchId = nextMatchData[1].matchId;
        console.log('nextMatchId', nextMatchId);
        if (nextMatchId) {
          await module.monkeyPicksNotification(nextMatchId);
        }
      }

      const remainingMatches = await model.matchesList.countDocuments(query);

      if (remainingMatches === 0) {
        await module.monkeyPicksWinningPrizeDistribution(seriesId);
      }

      console.log("✅ Winning points & ranks updated successfully");
      return { status: "success" };
      // return res.status(200).send({
      //       status: "success",
      //       message: "User winningPointsUpdateOnMonkeyPicks successfully",
      //       data: null
      //     })
    } catch (error) {
      console.error("❌ Error in winningPointsUpdateOnMonkeyPicks:", error);
      return { status: "fail", message: "Internal error" };
    }
  };

  module.monkeyPicksWinningPrizeDistribution = async function (seriesId) {
    try {
      console.log('monkeyPicksWinningPrizeDistribution called');

      // Fetch all participants at once and sort by rank
      const participants = await model.picksParticipant.find({ seriesId: seriesId }).sort({ rank: 1 });
      console.log('participants', participants.length);

      // Group participants by picks_id
      const winnerData = participants.reduce((acc, participant) => {
        const existingContest = acc.find(item => item.picks_id.toString() === participant.picks_id.toString());

        const userData = {
          user_id: participant.user_id,
          type: participant.type,
          rank: participant.rank,
          id: participant._id
        };

        if (existingContest) {
          existingContest.users.push(userData);
        } else {
          acc.push({
            picks_id: participant.picks_id,
            type: participant.type,
            users: [userData],
            auto_prize_breakdowns: participant.auto_prize_breakdowns
          });
        }
        return acc;
      }, []);
      console.log('winnerData', JSON.stringify(winnerData, null, 2));
      // Calculate winning prizes
      const winningPrize = winnerData.map(contest => {
        const { picks_id, type, users, auto_prize_breakdowns } = contest;
        const participant = { picks_id, type, users: [] };

        for (let j = 0; j < auto_prize_breakdowns.length && j < users.length; j++) {
          const { from, to } = auto_prize_breakdowns[j].range;
          const price = Number(auto_prize_breakdowns[j].price);
          const fromNum = Number(from);
          const toNum = Number(to);

          if (fromNum === toNum) {
            if (users[j]) {
              participant.users.push({
                user_id: users[j].user_id,
                rank: users[j].rank,
                id: users[j].id,
                prize: price
              });
            }
          } else {
            const end = Math.min(toNum, users.length);
            for (let k = fromNum - 1; k < end; k++) {
              if (users[k]) {
                participant.users.push({
                  user_id: users[k].user_id,
                  rank: users[k].rank,
                  id: users[k].id,
                  prize: price
                });
              }
            }
          }
        }
        return participant;
      });
      console.log('winningPrize', JSON.stringify(winningPrize, null, 2));
      // Calculate average prize for users with same rank
      const usersArr = winningPrize.map(contest => {
        const { picks_id, type, users } = contest;
        const rankGroups = {};

        // Group users by rank
        users.forEach(user => {
          if (!rankGroups[user.rank]) {
            rankGroups[user.rank] = [];
          }
          rankGroups[user.rank].push(user);
        });

        // Calculate average prize for each rank group
        const processedUsers = Object.values(rankGroups).flatMap(group => {
          if (group.length > 1) {
            const total = group.reduce((sum, user) => sum + user.prize, 0);
            const avgPrize = total / group.length;
            return group.map(user => ({
              ...user,
              prize: avgPrize
            }));
          }
          return group;
        });

        return {
          picks_id,
          type,
          users: processedUsers
        };
      });
      console.log('usersArr', JSON.stringify(usersArr, null, 2));
      // Process all updates in parallel
      await Promise.all(usersArr.map(async contest => {
        const { picks_id, type, users } = contest;
        let contestDetails = null;
        if (type === 'public') {
          contestDetails = await model.monkeyPicks.findOne({ _id: picks_id }, { monkeyPicks_name: 1, joinCount: 1 });
        } else if (type === 'private') {
          contestDetails = await model.privatePicks.findOne({ _id: picks_id }, { monkeyPicks_name: 1, joinCount: 1 });
        }
        let contest_name = contestDetails.monkeyPicks_name;
        await Promise.all(users.map(async user => {
          // Update user wallet
          const userData = await model.user.findByIdAndUpdate(user.user_id, {
            $inc: { wallet: user.prize, winnings: user.prize }
          });

          if (userData) {
            // Update participant record
            await model.picksParticipant.updateOne(
              {
                picks_id,
                type,
                user_id: user.user_id,
                rank: user.rank,
              },
              { $set: { win_prize: user.prize } }
            );

            // Create transaction
            const transactionPromise = model.transaction.create({
              user_id: userData._id,
              amount: user.prize,
              action: "Credit",
              transaction_id: await helper.generateTransactionID(),
              status: "Successful",
              picks_id,
              message: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`
            });

            // Handle notifications if enabled

            const notificationPromise = model.notification.create({
              title: "Won Prize",
              message: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`,
              receiver: {
                role: "user",
                id: userData._id
              },
              extraData: {
                redirect: "Won Prize"
              }
            });
            if (userData?.notificationEnabled) {
              if (userData?.fcmToken) {
                const message = {
                  notification: {
                    title: "Won Prize",
                    // body: `You won ${user.prize} by rank ${user.rank} in ${contest_name}.`,
                    body: `You won $${user.prize} in "${contest_name}" by finishing #${user.rank} out of ${contestDetails?.joinCount}`,
                  },
                  token: userData.fcmToken,
                };

                const fcmPromise = admin.messaging().send(message)
                  .then(() => console.log(`Notification sent successfully to user ${userData._id}`))
                  .catch(error => console.error("Error sending notification:", error));

                await Promise.all([transactionPromise, notificationPromise, fcmPromise]);
              } else {
                console.log(`User ${userData._id} does not have a valid FCM token`);
                await Promise.all([transactionPromise, notificationPromise]);
              }
            } else {
              await transactionPromise;
            }
          }
        }));
      }));

      return { status: 'success' };
    } catch (error) {
      console.log('catch error in winningPrizeDistribution', error);
      return { status: 'fail' };
    }
  };

  module.monkeyPicksNotification = async function (matchId) {
    try {
      console.log('monkeyPicksNotification matchId', matchId);
      const matchData = await model.matchesList.findOne({ matchId: matchId });
      if (!matchData) {
        return { status: 'fail', message: 'No match found' };
      }
      const matchInfo = await model.matchInfo.findOne({ matchId: matchId });
      if (!matchInfo) {
        return { status: 'fail', message: 'No match info found' };
      }
      const info = matchInfo.data?.matchInfo;
      const tossResult =
        info?.state === "rain" || info?.state === "delay"
          ? info.status
          : info?.tossResults?.decision
            ? `${info.tossResults.tossWinnerName} opt to ${info.tossResults.decision === "Bowling" ? "bowl" : "bat"
            }`
            : "";
      const userPicksList = await model.userPicks.find({});
      for (const userPick of userPicksList) {
        const { user_id } = userPick;
        const userData = await model.user.findById(user_id).select('notificationEnabled fcmToken');
        if (!userData) {
          continue;
        }
        if (userData?.notificationEnabled) {
          if (userData?.fcmToken) {
            const message = {
              notification: {
                title: "Toss Result",
                body: tossResult,
              },
              token: userData.fcmToken,
            };

            const fcmPromise = admin.messaging().send(message)
              .then(() => console.log(`Notification sent successfully to user ${userData._id}`))
              .catch(error => console.error("Error sending notification:", error));

            await Promise.all([fcmPromise]);
          }
        }
      }


    } catch (error) {
      console.log('catch error in monkeyPicksNotification', error);
      return { status: 'fail' };
    }
  }

  module.playersLastMatchesUpdate = async function (matchId, matchFormat) {
    try {
      // matchId =87878;
      console.log('playersLastMatchesUpdate matchId', matchId);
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
                // console.log('playerData[k]',playerData[k], format, playerData[k].batId);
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
              // console.log("🚀 ~ team:", team)
              for (let playerId of Object.keys(team?.players)) {
                let player = team?.players[playerId];
                if (player?.isPlaying == 0) {
                  let playersLastMatches = await model.playersLastMatches.findOne({ matchFormat: matchPlayers.matchFormat, playerId: playerId });
                  if (playersLastMatches) {
                    let lastMatches = playersLastMatches.matches.find((m) => m.matchId == matchId)
                    if (!lastMatches) {
                      if (playersLastMatches.matches.length > 9) {
                        await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerId }, { $pop: { matches: -1 } })
                      }
                      player = JSON.parse(JSON.stringify(player));
                      // player.matchId = matchId;
                      // player.batId = playerId;
                      // player.batName = player.fullName;
                      // player.batShortName = player.nickName;
                      // let matchType = matchPlayers?.matchType || '';
                      // player.matchType = matchType;
                      // let seriesId = matchPlayers?.seriesId || 0;
                      // player.seriesId = seriesId;
                      // let seriesName = matchPlayers?.seriesName || '';
                      // player.seriesName = seriesName;
                      // player.teamId = teamId;
                      // player.teamName = team?.teamSName;
                      // player.oppTeamId = oppTeamId;
                      // player.oppTeamName = matchPlayers.teams[oppTeamId].teamSName;
                      let PlayerData = {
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
                      // console.log('playerData[k]',playerData[k], format, playerData[k].batId);
                      await model.playersLastMatches.updateOne({ matchFormat: matchFormat, playerId: playerId },
                        { $push: { matches: PlayerData } }
                      )
                    }
                  } else {
                    player = JSON.parse(JSON.stringify(player));
                    // player.matchId = matchId;
                    // player.batId = playerId;
                    // player.batName = player.fullName;
                    // player.batShortName = player.nickName;
                    // let matchType = matchPlayers?.matchType || '';
                    // player.matchType = matchType;
                    // let seriesId = matchPlayers?.seriesId || 0;
                    // player.seriesId = seriesId;
                    // let seriesName = matchPlayers?.seriesName || '';
                    // player.seriesName = seriesName;
                    // player.teamId = teamId;
                    // player.teamName = team?.teamSName;
                    // player.oppTeamId = oppTeamId;
                    // player.oppTeamName = matchPlayers.teams[oppTeamId].teamSName;
                    let PlayerData = {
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

  module.refundAmountToParticipants = async function (matchId) {
    try {
      console.log('refundAmountToParticipants matchId', matchId);
      let participants = await model.contestParticipants.find({ match_id: matchId }).populate("contest_id").populate("user_id");
      for (let participant of participants) {
        let contestFee = participant.contest_id.entry_fees;
        let contest_name = participant.contest_id.contest_size > 2 ? participant.contest_id.contest_name : participant.contest_id.contest_category;
        console.log("🚀 ~ contestFee:", contestFee)
        await model.user.updateOne({ _id: participant.user_id._id }, { $inc: { "wallet": contestFee } });
        await model.transaction.create({
          user_id: participant.user_id._id,
          amount: contestFee,
          action: "Credit",
          transaction_id: await helper.generateTransactionID(),
          status: "Successful",
          contest_id: participant.contest_id,
          // message: `Match is cancelled your amount ${contestFee} is refunded.`
          message: `$${contestFee} was refunded to your account since "${contest_name}" was canceled.`
        })
        model.notification.create({
          title: "Amount Refund",
          message: `$${contestFee} was refunded to your account since "${contest_name}" was canceled.`,
          receiver: {
            role: "user",
            id: participant?.user_id?._id
          },
          extraData: {
            redirect: "My Contest"
          }
        })
        if (participant.user_id?.notificationEnabled) {
          if (participant?.user_id?.fcmToken) {
            const message = {
              notification: {
                title: "Amount Refund",
                body: `$${contestFee} was refunded to your account since "${contest_name}" was canceled.`,
              },
              token: participant?.user_id?.fcmToken, // Ensure this is valid
            };
            try {
              await admin.messaging().send(message);
              console.log(`Notification sent successfully to user ${participant.user_id._id}`);
            } catch (error) {
              console.error("Error sending notification:", error);
            }
          } else {
            console.log(`User ${participant.user_id._id} does not have a valid FCM token`);
          }
        }
      }
      await model.matchScoresData.findOneAndUpdate({ 'data.matchHeader.matchId': matchId }, { $set: { isResult: true } }, { new: true });
      return { status: 'success' };
    } catch (error) {
      console.log('catch error in refundAmountToParticipants', error);
      return { status: 'fail' };
    }
  }

  module.refundAmountToNonGuaranteed = async function (contest_id) {
    try {
      console.log('refundAmountToNonGuaranteed contest_id', contest_id);
      let participants = await model.contestParticipants.find({ contest_id: contest_id }).populate("contest_id").populate("user_id");
      for (let participant of participants) {
        let contestFee = participant.contest_id.entry_fees;
        let contest_name = participant.contest_id.contest_size > 2 ? participant.contest_id.contest_name : participant.contest_id.contest_category;
        console.log("🚀 ~ contestFee:", contestFee)
        await model.user.updateOne({ _id: participant.user_id._id }, { $inc: { "wallet": contestFee } });
        await model.transaction.create({
          user_id: participant.user_id._id,
          amount: contestFee,
          action: "Credit",
          transaction_id: await helper.generateTransactionID(),
          status: "Successful",
          contest_id: contest_id,
          message: `${contestFee} was refunded to your account since "${contest_name}" was canceled.`
        })
        model.notification.create({
          title: "Amount Refund",
          message: `${contestFee} was refunded to your account since "${contest_name}" was canceled.`,
          receiver: {
            role: "user",
            id: participant?.user_id?._id
          },
          extraData: {
            redirect: "My Contest"
          }
        })
        if (participant.user_id?.notificationEnabled) {
          if (participant?.user_id?.fcmToken) {
            const message = {
              notification: {
                title: "Amount Refund",
                body: `${contestFee} was refunded to your account since "${contest_name}" was canceled.`,
              },
              token: participant?.user_id?.fcmToken, // Ensure this is valid
            };

            try {
              await admin.messaging().send(message);
              console.log(`Notification sent successfully to user ${participant.user_id._id}`);
            } catch (error) {
              console.error("Error sending notification:", error);
            }
          } else {
            console.log(`User ${participant.user_id._id} does not have a valid FCM token`);
          }
        }
        await model.contestParticipants.deleteOne({ _id: participant._id });
      }
      await model.contest.findOneAndUpdate({ _id: contest_id }, { $set: { isRefunded: true } }, { new: true });
      return { status: 'success' };
    } catch (error) {
      console.log('catch error in refundAmountToNonGuaranteed', error);
      return { status: 'fail' };
    }
  }

  module.fourPointsUpdate = async function (matchId) {
    try {
      // matchId = 87871;
      console.log('fourPointsUpdate call:');
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      let playerIds = []
      let playerData = [];
      if (matchPlayers) {
        Object.entries(matchPlayers?.teams).forEach(([key, val]) => {
          playerData.push(...Object.values(val.players))
        })
        for (let fourPoint of playerData) {
          if (fourPoint?.points == 4) {
            playerIds.push(fourPoint?.id);
          }
        }
      }
      // console.log('playerIds',playerIds);
      // let playerIds=[ 8271, 7910, 1742, 2258, 13940, 12258, 9311, 6507, 13217, 10045, 8349 ];
      let participants = await model.contestParticipants.find({ match_id: matchId });
      console.log('participants length:', participants.length);
      const bulkupdates = [];
      if (participants.length > 0 && playerIds.length > 0) {
        let format = matchPlayers.matchFormat;
        let matchFormat = ['Test', 'TEST']
        format = matchFormat.includes(format) ? 'Test Match' : format;
        let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
        let point_system = fantasyPoints?.point_system || [];
        let fantasyPoint;
        if (point_system.length > 0) {
          fantasyPoint = point_system.find((bowl) => bowl.category == 'Other');
        }
        fantasyPoint = fantasyPoint?.points_data || [];
        let captain = 2;
        let viceCaptain = 1.5;
        let playingXI = 4;

        for (let fantasyPointType of fantasyPoint) {
          if (fantasyPointType?.points_type == 'Captain') {
            captain = +fantasyPointType?.points
          }
          if (fantasyPointType?.points_type == 'Vice Captain') {
            viceCaptain = +fantasyPointType?.points
          }
          // if (fantasyPointType?.points_type == 'Playing XI') {
          //   playingXI = +fantasyPointType?.points
          // }
        }

        captain = +playingXI * captain;
        viceCaptain = +playingXI * viceCaptain;
        for (let playerId of playerIds) {
          bulkupdates.push({
            "updateMany": {
              "filter": {
                "match_id": matchId,
                "player_list": { "$exists": true },
                "player_list": {
                  "$elemMatch": {
                    "player_id": playerId,
                    "points": 0,
                    "isCaptain": false,
                    "isViceCaptain": false
                  }
                }
              },
              "update": { "$inc": { "player_list.$[elem].points": playingXI } },
              "arrayFilters": [{ "elem.player_id": playerId }],
            }
          });

          bulkupdates.push({
            "updateMany": {
              "filter": {
                "match_id": matchId,
                "player_list": { "$exists": true },
                "player_list": {
                  "$elemMatch": {
                    "player_id": playerId,
                    "points": 0,
                    "isCaptain": true,
                    "isViceCaptain": false
                  }
                }
              },
              "update": { "$inc": { "player_list.$[elem].points": captain } },
              "arrayFilters": [{ "elem.player_id": playerId }],
            }
          });

          bulkupdates.push({
            "updateMany": {
              "filter": {
                "match_id": matchId,
                "player_list": { "$exists": true },
                "player_list": {
                  "$elemMatch": {
                    "player_id": playerId,
                    "points": 0,
                    "isCaptain": false,
                    "isViceCaptain": true,
                  }
                }
              },
              "update": { "$inc": { "player_list.$[elem].points": viceCaptain } },
              "arrayFilters": [{ "elem.player_id": playerId }],
            }
          });
        }
        // console.log('bulkupdates',bulkupdates);
        // let update = await model.contestParticipants.bulkWrite(bulkupdates)
        // console.log('update', update)
        await model.contestParticipants.bulkWrite(bulkupdates).then(async data => {
          try {
            console.log('Now Going to update total points and rakings of each teams and each contests in current match');
            //Update Total Points and Rankings
            const aggregationPointsAndRankPipeline = [
              {
                '$match': {
                  'match_id': matchId
                }
              }, {
                '$project': {
                  'contest_id': 1,
                  'team_id': '$_id',
                  'totalPoints': {
                    '$sum': '$player_list.points'
                  }
                }
              }, {
                '$group': {
                  '_id': {
                    'contest_id': '$contest_id',
                    'team_id': '$team_id'
                  },
                  'totalPoints': {
                    '$sum': '$totalPoints'
                  }
                }
              }, {
                '$sort': {
                  '_id.contest_id': 1,
                  'totalPoints': -1
                }
              }, {
                '$group': {
                  '_id': '$_id.contest_id',
                  'teams': {
                    '$push': {
                      'team_id': '$_id.team_id',
                      'totalPoints': '$totalPoints'
                    }
                  }
                }
              }, {
                '$addFields': {
                  'teams': {
                    '$map': {
                      'input': '$teams',
                      'as': 'team',
                      'in': {
                        '$mergeObjects': [
                          '$$team', {
                            'rank': {
                              '$indexOfArray': [
                                '$teams.totalPoints', '$$team.totalPoints'
                              ]
                            }
                          }
                        ]
                      }
                    }
                  }
                }
              }, {
                '$group': {
                  '_id': '$_id',
                  'teams': {
                    '$push': '$teams'
                  }
                }
              }
            ]

            // Execute the aggregation pipeline
            const result = await model.contestParticipants.aggregate(aggregationPointsAndRankPipeline);

            // Initialize bulkWrite operations array
            const bulkWritePointUpdateOperations = [];
            result.forEach(function (contest) {
              contest.teams[0].forEach(function (team) {
                bulkWritePointUpdateOperations.push({
                  updateOne: {
                    filter: { "_id": team.team_id },
                    update: {
                      $set: {
                        "points": team.totalPoints,
                        "rank": team.rank + 1
                      }
                    }
                  }
                });
              });
            });

            console.log("Total update queries in bulk update total points and ranks generated", bulkWritePointUpdateOperations.length);
            // Execute bulkWrite operations
            // model.contestParticipants.bulkWrite(bulkWritePointUpdateOperations).then(result => {
            // }).catch(err => {
            //   console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
            // })
            // Execute bulkWrite operations in batches
            const batchSize = 1000; // Adjust the batch size as needed
            const totalOperations = bulkWritePointUpdateOperations.length;
            const promiseArray = [];
            for (let i = 0; i < totalOperations; i += batchSize) {
              const batchOperations = bulkWritePointUpdateOperations.slice(i, i + batchSize);
              promiseArray.push(model.contestParticipants.bulkWrite(batchOperations, { ordered: false })) // Execute bulkWrite operation with unordered flag
            }

          } catch (error) {
            console.error("Error while updating ranks and total points of teams in current live match", error);
          }
        }).catch(err => {
          console.error("error while bulk updating player contestParticipants in teams collection", err)
        });
      }

    } catch (error) {
      console.log('catch error in fourPointsUpdate:', error);
    }
  }

  module.playerFaceImageUpdate = async function (matchId) {
    try {
      // matchId = 87871;
      console.log('playerFaceImageUpdate call:', matchId);
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      if (matchPlayers && matchPlayers?.teams && !matchPlayers?.isfaceImage) {
        let isUpdate = false;
        let playersImage = [];
        let bothXI = 0;
        for (let teamId of Object.keys(matchPlayers?.teams)) {
          let getTeam = await getTeamByMatchId(matchId, teamId); // if both team playing XI declate then (isPlayingXI true)
          if (getTeam) {
            if (getTeam?.players?.Squad) {
              break;
            } else {
              let XIPlayers = getTeam?.players['playing XI'];
              if (XIPlayers.length >= 11) {
                bothXI += 1;
                for (let player of XIPlayers) {
                  let playerArra = {
                    teamId: teamId,
                    playerId: player?.id,
                    faceImageId: player?.faceImageId
                  }
                  playersImage.push(playerArra)
                }
                let benchPlayer = getTeam?.players['bench'];
                if (benchPlayer.length > 0) {
                  for (let bench of benchPlayer) {
                    let playerArra = {
                      teamId: teamId,
                      playerId: bench?.id,
                      faceImageId: bench?.faceImageId
                    }
                    playersImage.push(playerArra)
                  }
                }
              }
            }
          }
        }
        if (playersImage.length > 0 && bothXI == 2) {
          let bulkupdates = [];
          for (let playerImage of playersImage) {
            bulkupdates.push({
              "updateMany": {
                "filter": {
                  "matchId": matchId,
                  [`teams.${playerImage.teamId}.players.${playerImage.playerId}.id`]: +playerImage.playerId
                },
                "update": {
                  "$set": {
                    [`teams.${playerImage.teamId}.players.${playerImage.playerId}.faceImageId`]: playerImage.faceImageId
                  }
                }
              }
            });
          }
          await model.matchPlayers.bulkWrite(bulkupdates).then(async data => {
            try {
              isUpdate = true;
              console.log("bulkoperations to be performed for all player image", data);
            } catch (error) {
              console.log("Error while updating teams players", error);
            }
          }).catch(err => {
            console.log("error while bulk updating player matchPlayers in teams collection", err)
          });
        }
        if (isUpdate) {
          await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { isfaceImage: true });
        }
      }
      return ({
        status: "success",
        message: "Image update Successfully"
      })
    } catch (error) {
      console.log('catch error in playerFaceImageUpdate:', error);
      return ({
        status: "error",
        message: "Somethig went wrong"
      })
    }
  }

  module.playersPointsReset = async function (matchId, scoreCards, isParticipated, isMatchFinished) {
    try {
      console.log('playersPointsReset data:', matchId);
      for (let scoreCard of scoreCards) {
        let batTeamId = scoreCard?.batTeamDetails?.batTeamId;
        let bowlTeamId = scoreCard?.bowlTeamDetails?.bowlTeamId;
        let batsmenData = scoreCard?.batTeamDetails?.batsmenData;
        let bowlersData = scoreCard?.bowlTeamDetails?.bowlersData;
        for (let batsmen of Object.values(batsmenData)) {
          let bettingData = await module.batsmenOnMatchFinished(matchId, batsmen, batTeamId, bowlTeamId, isParticipated);
          console.log('bettingData', bettingData);
        }
        for (let bowlers of Object.values(bowlersData)) {
          let bowlerData = await module.bowlersOnMatchFinished(matchId, bowlers, bowlTeamId, isParticipated, isMatchFinished);
          console.log('bowlerData', bowlerData);
        }
      }
      await module.playerPointsResetInMatchPlayer(matchId)
      return { status: 'success' };
    } catch (error) {
      console.log('catch error in playersPointsReset', error);
      return { status: 'fail' };
    }
  }

  module.batsmenOnMatchFinished = async function (matchId, batsmen, batTeamId, bowlTeamId, isParticipated) {
    try {
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      let matchFormat = matchPlayers?.matchFormat;
      if (batsmen?.balls > 0) {
        let batId = batsmen?.batId;
        let batPointObj = await module.battingPoint(matchId, matchFormat, batsmen, batTeamId, bowlTeamId, isParticipated);
        console.log('matchId=============1', matchId);
        console.log('batTeamId=============1', batTeamId);
        console.log('batId=============1', batId);
        console.log('batting pointObj=============', batPointObj);
        let update = {};
        let isPointReset = matchPlayers?.teams[batTeamId]?.players[batId]?.isPointReset || false;
        let points = isPointReset ? matchPlayers?.teams[batTeamId]?.players[batId]?.points || 4 : 4;
        points = points + +batPointObj?.batPoints;
        let kye = `teams.${batTeamId}.players.${batId}.points`;
        update[kye] = +points;
        let ballsFacedkye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
        update[ballsFacedkye] = +batsmen?.balls;
        if (!isPointReset) {
          let updateData = {};
          let isPointResetkye = `teams.${batTeamId}.players.${batId}.isPointReset`;
          updateData[isPointResetkye] = true;
          let catchesCountKye = `teams.${batTeamId}.players.${batId}.catchesCount`;
          updateData[catchesCountKye] = 0;
          let catchesPointskye = `teams.${batTeamId}.players.${batId}.catchesPoints`;
          updateData[catchesPointskye] = 0;
          let runsKye = `teams.${batTeamId}.players.${batId}.runs`;
          updateData[runsKye] = 0;
          let runsPointsKye = `teams.${batTeamId}.players.${batId}.runsPoints`;
          updateData[runsPointsKye] = 0;
          let runsBonusPointsKye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
          updateData[runsBonusPointsKye] = 0;
          let foursKye = `teams.${batTeamId}.players.${batId}.fours`;
          updateData[foursKye] = 0;
          let foursPointsKye = `teams.${batTeamId}.players.${batId}.foursPoints`;
          updateData[foursPointsKye] = 0;
          let sixesKye = `teams.${batTeamId}.players.${batId}.sixes`;
          updateData[sixesKye] = 0;
          let sixesPointsKye = `teams.${batTeamId}.players.${batId}.sixesPoints`;
          updateData[sixesPointsKye] = 0;
          let srKye = `teams.${batTeamId}.players.${batId}.sr`;
          updateData[srKye] = 0;
          let srPointsKye = `teams.${batTeamId}.players.${batId}.srPoints`;
          updateData[srPointsKye] = 0;
          let duckKye = `teams.${batTeamId}.players.${batId}.duck`;
          updateData[duckKye] = 'No';
          let duckPointsKye = `teams.${batTeamId}.players.${batId}.duckPoints`;
          updateData[duckPointsKye] = 0;
          let wicketsKye = `teams.${batTeamId}.players.${batId}.wickets`;
          updateData[wicketsKye] = 0;
          let wicketsPointsKye = `teams.${batTeamId}.players.${batId}.wicketsPoints`;
          updateData[wicketsPointsKye] = 0;
          let wicketsBonusKye = `teams.${batTeamId}.players.${batId}.wicketBonus`;
          updateData[wicketsBonusKye] = 0;
          let wicketsBonusPointsKye = `teams.${batTeamId}.players.${batId}.wicketBonusPoints`;
          updateData[wicketsBonusPointsKye] = 0;
          let maidenOverKye = `teams.${batTeamId}.players.${batId}.maidenOver`;
          updateData[maidenOverKye] = 0;
          let maidenOverPointsKye = `teams.${batTeamId}.players.${batId}.maidenOverPoints`;
          updateData[maidenOverPointsKye] = 0;
          let erKye = `teams.${batTeamId}.players.${batId}.er`;
          updateData[erKye] = 0;
          let erPointsKye = `teams.${batTeamId}.players.${batId}.erPoints`;
          updateData[erPointsKye] = 0;
          let catchBonusKye = `teams.${batTeamId}.players.${batId}.catchBonus`;
          updateData[catchBonusKye] = 'No';
          let catchBonusPointskye = `teams.${batTeamId}.players.${batId}.catchBonusPoints`;
          updateData[catchBonusPointskye] = 0;
          let runOutStumpingKye = `teams.${batTeamId}.players.${batId}.runOutStumping`;
          updateData[runOutStumpingKye] = 0;
          let runOutStumpingPointsKye = `teams.${batTeamId}.players.${batId}.runOutStumpingPoints`;
          updateData[runOutStumpingPointsKye] = 0;
          let playerOfMatchKye = `teams.${batTeamId}.players.${batId}.playerOfMatch`;
          updateData[playerOfMatchKye] = 'No';
          let playerOfMatchPointsKye = `teams.${batTeamId}.players.${batId}.playerOfMatchPoints`;
          updateData[playerOfMatchPointsKye] = 0;
          let ballsFacedKye = `teams.${batTeamId}.players.${batId}.ballsFaced`;
          updateData[ballsFacedKye] = 'No';
          let ballsFacedPointKye = `teams.${batTeamId}.players.${batId}.ballsFacedPoint`;
          updateData[ballsFacedPointKye] = 0;
          let oversBowledKye = `teams.${batTeamId}.players.${batId}.oversBowled`;
          updateData[oversBowledKye] = 0;
          let oversBowledPointKye = `teams.${batTeamId}.players.${batId}.oversBowledPoint`;
          updateData[oversBowledPointKye] = 0;
          let isPlayingKye = `teams.${batTeamId}.players.${batId}.isPlaying`;
          updateData[isPlayingKye] = 1;
          await model.matchPlayers.updateOne({ matchId: matchId }, { $set: updateData });
        }
        let srkye = `teams.${batTeamId}.players.${batId}.sr`;
        update[srkye] = +batsmen?.strikeRate;
        let srPointskye = `teams.${batTeamId}.players.${batId}.srPoints`;
        update[srPointskye] = +batPointObj?.strikeRatePoints;
        if (+batsmen?.runs > 0) {
          let runkye = `teams.${batTeamId}.players.${batId}.runs`;
          update[runkye] = +batsmen?.runs;
          let runsPointskye = `teams.${batTeamId}.players.${batId}.runsPoints`;
          update[runsPointskye] = +batPointObj?.runPoint;
        }
        if (+batsmen?.fours > 0) {
          let fourskye = `teams.${batTeamId}.players.${batId}.fours`;
          update[fourskye] = +batsmen?.fours;
          let foursPointskye = `teams.${batTeamId}.players.${batId}.foursPoints`;
          update[foursPointskye] = +batPointObj?.fourPoints;
        }
        if (+batsmen?.sixes > 0) {
          let sixeskye = `teams.${batTeamId}.players.${batId}.sixes`;
          update[sixeskye] = +batsmen?.sixes;
          let sixesPointskye = `teams.${batTeamId}.players.${batId}.sixesPoints`;
          update[sixesPointskye] = +batPointObj?.sixPoints;
        }
        if (+batPointObj?.runBonusPoints > 0) {
          let runsBonusPointskye = `teams.${batTeamId}.players.${batId}.runsBonusPoints`;
          update[runsBonusPointskye] = +batPointObj?.runBonusPoints;
        }
        if (+batPointObj?.dismissalForDuck != 0) {
          let duckkye = `teams.${batTeamId}.players.${batId}.duck`;
          update[duckkye] = 'Yes';
          let duckPointskye = `teams.${batTeamId}.players.${batId}.duckPoints`;
          update[duckPointskye] = +batPointObj?.dismissalForDuck;
        }
        // console.log('update=============', JSON.stringify(update), null, 2);
        let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { $set: update });
        if (updateMatchBatsmanPlayer && points && isParticipated) {
          let matchData = {
            matchId: matchId,
            teamId: batTeamId,
            playerId: batId,
            points: points,
            credit_points: updateMatchBatsmanPlayer.teams[batTeamId].players[batId].credit_points,
            average: updateMatchBatsmanPlayer.teams[batTeamId].players[batId].average
          }
          // module.pointsUpdateOnTeamPlayers(matchData);
          module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
            console.error('catche error in pointsUpdateOnTeamPlayers:', err)
          });
        }
        return ({
          status: "success",
          message: "Player update successfully"
        })
      }
    } catch (error) {
      console.log('Catch Error in batsmenOnMatchFinished:', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.bowlersOnMatchFinished = async function (matchId, bowlers, bowlTeamId, isParticipated, isMatchFinished) {
    try {
      let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
      let matchFormat = matchPlayers?.matchFormat;
      let batPointObj = await module.bowlingPoint(matchId, matchFormat, bowlers, bowlTeamId, isParticipated, isMatchFinished);
      return ({
        status: "success",
        message: "Player update successfully"
      })
    } catch (error) {
      console.log('Catch Error in bowlersOnMatchFinished:', error);
      return ({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.playerPointsResetInMatchPlayer = async function (matchId) {
    try {
      const matchPlayers = await model.matchPlayers.findOne({ matchId });
      if (!matchPlayers) {
        return { status: 'success' };
        // return res.status(404).send({
        //   status: "error",
        //   message: "Match not found.",
        //   data: null,
        // });
      }

      const bulkUpdates = [];

      for (const teamId of Object.keys(matchPlayers.teams)) {
        const team = matchPlayers.teams[teamId];

        for (const playerIdStr of Object.keys(team.players)) {
          const playerId = +playerIdStr;

          bulkUpdates.push({
            updateMany: {
              filter: {
                matchId,
                [`teams.${teamId}.players.${playerId}.id`]: playerId,
              },
              update: {
                $set: {
                  [`teams.${teamId}.players.${playerId}.isPointReset`]: false,
                },
              },
            },
          });
        }
      }

      if (bulkUpdates.length > 0) {
        const result = await model.matchPlayers.bulkWrite(bulkUpdates);
        console.log("Bulk update result:", result);
      }
      return { status: 'success' };
      // return res.status(200).send({
      //   status: "success",
      //   message: "Players' points reset successfully.",
      //   data: null,
      // });
    } catch (error) {
      console.error("Error in playerPointsResetInMatchPlayer:", error);
      return { status: 'fail' };
      // return res.status(500).send({
      //   status: "error",
      //   message: "Internal server error.",
      //   data: null,
      // });
    }
  };


  module.battingPoint = async (matchId, format, batsmen, batTeamId, bowlTeamId, isParticipated) => {
    try {
      console.log('batsmen', batsmen);
      console.log('format', format);
      let matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;
      let runPoint = 0;
      let batPoints = 0;
      let fourPoints = 0;
      let sixPoints = 0;
      let runBonusPoints = 0;
      let dismissalForDuck = 0;
      let strikeRatePoints = 0;
      if (batsmen?.balls > 0) {
        let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
        let point_system = fantasyPoints?.point_system || [];
        let fantasyPointData = [];
        if (point_system.length > 0) {
          fantasyPointData = point_system.find((bat) => bat.category == 'Batting');
          fantasyPointData = fantasyPointData?.points_data || [];
        }
        for (let fantasyPoint of fantasyPointData) {
          if (batsmen?.runs > 0 && fantasyPoint.points_type == 'Runs') {
            runPoint = +fantasyPoint.points * batsmen?.runs
            batPoints = +runPoint;
          }
          if (batsmen?.fours > 0 && fantasyPoint.points_type == 'Boundary Bonus') {
            fourPoints = +fantasyPoint.points * batsmen?.fours
            batPoints += +fourPoints;
          }
          if (batsmen?.sixes > 0 && fantasyPoint.points_type == 'Six Bonus') {
            sixPoints = +fantasyPoint.points * batsmen?.sixes
            batPoints += +sixPoints;
          }
          if (batsmen?.runs >= 30 && fantasyPoint.points_type == '30 Run Bonus') {
            runBonusPoints = +fantasyPoint.points;
            batPoints += +fantasyPoint.points;
          }
          if (batsmen?.runs >= 50 && fantasyPoint.points_type == 'Half-Century Bonus') {
            runBonusPoints += +fantasyPoint.points;
            batPoints += +fantasyPoint.points;
          }
          if (batsmen?.runs >= 100 && fantasyPoint.points_type == 'Century Bonus') {
            runBonusPoints += +fantasyPoint.points;
            batPoints += +fantasyPoint.points
          }
          if (batsmen?.runs == 0 && batsmen?.balls > 0 && batsmen?.wicketCode != "" && fantasyPoint.points_type == 'Dismissal for Duck') {
            dismissalForDuck = +fantasyPoint.points;
            batPoints = +fantasyPoint.points
          }
        }
        fantasyPointData = [];
        if (point_system.length > 0) {
          fantasyPointData = point_system.find((bat) => bat.category == 'Strike Rate');
          fantasyPointData = fantasyPointData?.points_data || [];
        }
        for (let fantasyPoint of fantasyPointData) {
          let stkr1 = fantasyPoint.text.split(' ')[0]
          let stkr2 = fantasyPoint.text.split(' ')[5]
          if (batsmen?.strikeRate >= +stkr1 && batsmen?.strikeRate < +stkr2) {
            batPoints += +fantasyPoint.points;
            strikeRatePoints = +fantasyPoint.points;
            break;
          }
        }
        if ((['CAUGHT', 'RUNOUT', 'CAUGHTBOWLED']).includes(batsmen?.wicketCode)) {
          let catchePoints = 0;
          let fieldingPoints = 0;
          let catchesBonusPoint = 0;
          let runoutPoint = 0;
          let stumpingPoint = 0;
          let catchId = batsmen?.fielderId1;
          let isCatch = false;
          let isRunOut = false;
          let isStumping = false;
          let catchesCount = 0;
          let playersData = await model.matchPlayers.findOne({ matchId: matchId });
          let isPointReset = playersData?.teams[bowlTeamId]?.players[catchId]?.isPointReset || false;
          if (batsmen?.wicketCode == 'CAUGHT' || batsmen?.wicketCode == 'CAUGHTBOWLED') {
            isCatch = true;
            catchesCount = isPointReset ? playersData.teams[bowlTeamId].players[catchId].catchesCount || 0 : 0;
            catchesCount += 1;
          }
          if (batsmen?.wicketCode == 'RUNOUT') {
            isRunOut = true;
          }

          let fantasyPointData = [];
          if (point_system.length > 0) {
            fantasyPointData = point_system.find((bat) => bat.category == 'Fielding');
            fantasyPointData = fantasyPointData?.points_data || [];
          }
          for (let fantasyPoint of fantasyPointData) {
            if (fantasyPoint.points_type == 'Catch' && isCatch) {
              fieldingPoints += +fantasyPoint.points;
              catchePoints = +fantasyPoint.points;
            }
            if (fantasyPoint.points_type == '3 Catch Bonus' && catchesCount == 3) {
              fieldingPoints += +fantasyPoint.points;
              catchesBonusPoint = +fantasyPoint.points;
            }
            if (fantasyPoint.points_type == 'Runout' && isRunOut) {
              fieldingPoints += +fantasyPoint.points;
              runoutPoint = +fantasyPoint.points;
            }
            if (fantasyPoint.points_type == 'Stumping' && isStumping) {
              fieldingPoints += +fantasyPoint.points;
              stumpingPoint = +fantasyPoint.points;
            }
          }
          let update = {};
          let points = isPointReset ? playersData.teams[bowlTeamId]?.players[catchId]?.points || 4 : 4;
          points = points + +fieldingPoints;
          let kyepoint = `teams.${bowlTeamId}.players.${catchId}.points`;
          update = { [kyepoint]: +points }
          if (!isPointReset) {
            let updateData = {};
            let isPointResetkye = `teams.${bowlTeamId}.players.${catchId}.isPointReset`;
            updateData[isPointResetkye] = true;
            let catchesCountKye = `teams.${bowlTeamId}.players.${catchId}.catchesCount`;
            updateData[catchesCountKye] = 0;
            let catchesPointskye = `teams.${bowlTeamId}.players.${catchId}.catchesPoints`;
            updateData[catchesPointskye] = 0;
            let runsKye = `teams.${bowlTeamId}.players.${catchId}.runs`;
            updateData[runsKye] = 0;
            let runsPointsKye = `teams.${bowlTeamId}.players.${catchId}.runsPoints`;
            updateData[runsPointsKye] = 0;
            let runsBonusPointsKye = `teams.${bowlTeamId}.players.${catchId}.runsBonusPoints`;
            updateData[runsBonusPointsKye] = 0;
            let foursKye = `teams.${bowlTeamId}.players.${catchId}.fours`;
            updateData[foursKye] = 0;
            let foursPointsKye = `teams.${bowlTeamId}.players.${catchId}.foursPoints`;
            updateData[foursPointsKye] = 0;
            let sixesKye = `teams.${bowlTeamId}.players.${catchId}.sixes`;
            updateData[sixesKye] = 0;
            let sixesPointsKye = `teams.${bowlTeamId}.players.${catchId}.sixesPoints`;
            updateData[sixesPointsKye] = 0;
            let srKye = `teams.${bowlTeamId}.players.${catchId}.sr`;
            updateData[srKye] = 0;
            let srPointsKye = `teams.${bowlTeamId}.players.${catchId}.srPoints`;
            updateData[srPointsKye] = 0;
            let duckKye = `teams.${bowlTeamId}.players.${catchId}.duck`;
            updateData[duckKye] = 'No';
            let duckPointsKye = `teams.${bowlTeamId}.players.${catchId}.duckPoints`;
            updateData[duckPointsKye] = 0;
            let wicketsKye = `teams.${bowlTeamId}.players.${catchId}.wickets`;
            updateData[wicketsKye] = 0;
            let wicketsPointsKye = `teams.${bowlTeamId}.players.${catchId}.wicketsPoints`;
            updateData[wicketsPointsKye] = 0;
            let wicketsBonusKye = `teams.${bowlTeamId}.players.${catchId}.wicketBonus`;
            updateData[wicketsBonusKye] = 0;
            let wicketsBonusPointsKye = `teams.${bowlTeamId}.players.${catchId}.wicketBonusPoints`;
            updateData[wicketsBonusPointsKye] = 0;
            let maidenOverKye = `teams.${bowlTeamId}.players.${catchId}.maidenOver`;
            updateData[maidenOverKye] = 0;
            let maidenOverPointsKye = `teams.${bowlTeamId}.players.${catchId}.maidenOverPoints`;
            updateData[maidenOverPointsKye] = 0;
            let erKye = `teams.${bowlTeamId}.players.${catchId}.er`;
            updateData[erKye] = 0;
            let erPointsKye = `teams.${bowlTeamId}.players.${catchId}.erPoints`;
            updateData[erPointsKye] = 0;
            let catchBonusKye = `teams.${bowlTeamId}.players.${catchId}.catchBonus`;
            updateData[catchBonusKye] = 'No';
            let catchBonusPointskye = `teams.${bowlTeamId}.players.${catchId}.catchBonusPoints`;
            updateData[catchBonusPointskye] = 0;
            let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
            updateData[runOutStumpingKye] = 0;
            let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
            updateData[runOutStumpingPointsKye] = 0;
            let playerOfMatchKye = `teams.${bowlTeamId}.players.${catchId}.playerOfMatch`;
            updateData[playerOfMatchKye] = 'No';
            let playerOfMatchPointsKye = `teams.${bowlTeamId}.players.${catchId}.playerOfMatchPoints`;
            updateData[playerOfMatchPointsKye] = 0;
            let ballsFacedKye = `teams.${bowlTeamId}.players.${catchId}.ballsFaced`;
            updateData[ballsFacedKye] = 'No';
            let ballsFacedPointKye = `teams.${bowlTeamId}.players.${catchId}.ballsFacedPoint`;
            updateData[ballsFacedPointKye] = 0;
            let oversBowledKye = `teams.${bowlTeamId}.players.${catchId}.oversBowled`;
            updateData[oversBowledKye] = 0;
            let oversBowledPointKye = `teams.${bowlTeamId}.players.${catchId}.oversBowledPoint`;
            updateData[oversBowledPointKye] = 0;
            let isPlayingKye = `teams.${bowlTeamId}.players.${catchId}.isPlaying`;
            updateData[isPlayingKye] = 1;
            await model.matchPlayers.updateOne({ matchId: matchId }, { $set: updateData });
          }
          playersData = await model.matchPlayers.findOne({ matchId: matchId });
          if (isCatch) {
            let catchesCountKye = `teams.${bowlTeamId}.players.${catchId}.catchesCount`;
            update[catchesCountKye] = +catchesCount;
            let catchesPointskye = `teams.${bowlTeamId}.players.${catchId}.catchesPoints`;
            let catchesPoints = isPointReset ? playersData.teams[bowlTeamId].players[catchId].catchesPoints || 0 : 0;
            catchesPoints = catchesPoints + +catchePoints;
            update[catchesPointskye] = +catchesPoints
            if (catchesCount == 3) {
              let catchBonuskye = `teams.${bowlTeamId}.players.${catchId}.catchBonus`;
              update[catchBonuskye] = 'Yes'
              let catchBonusPointskye = `teams.${bowlTeamId}.players.${catchId}.catchBonusPoints`;
              update[catchBonusPointskye] = catchesBonusPoint
            }
          }
          if (isRunOut) {
            let runOutStumping = playersData.teams[bowlTeamId].players[catchId].runOutStumping || 0;
            runOutStumping = runOutStumping + 1
            let runOutStumpingKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumping`;
            update[runOutStumpingKye] = +runOutStumping;
            let runOutStumpingPoints = playersData.teams[bowlTeamId].players[catchId].runOutStumpingPoints || 0;
            runOutStumpingPoints = runOutStumpingPoints + +runoutPoint;
            let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${catchId}.runOutStumpingPoints`;
            update[runOutStumpingPointsKye] = +runOutStumpingPoints;
          }
          console.log('update=============', JSON.stringify(update), null, 2);
          let updateMatchBatsmanPlayer = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { $set: update });
          if (updateMatchBatsmanPlayer && points && isParticipated) {
            let matchData = {
              matchId: matchId,
              teamId: bowlTeamId,
              playerId: catchId,
              points: points,
              credit_points: updateMatchBatsmanPlayer.teams[bowlTeamId].players[catchId].credit_points,
              average: updateMatchBatsmanPlayer.teams[bowlTeamId].players[catchId].average
            }
            // module.pointsUpdateOnTeamPlayers(matchData);
            module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
              console.error('catche error in pointsUpdateOnTeamPlayers:', err)
            });
          }
        }
      }
      return {
        runPoint: runPoint,
        batPoints: batPoints,
        fourPoints: fourPoints,
        sixPoints: sixPoints,
        runBonusPoints: runBonusPoints,
        dismissalForDuck: dismissalForDuck,
        strikeRatePoints: strikeRatePoints,
      }
    } catch (error) {
      console.log("catch error in battingPoint:", error);
      return {}
    }
  }

  module.bowlingPoint = async (matchId, format, bowlers, bowlTeamId, isParticipated, isMatchFinished) => {
    try {
      console.log('bowlers', bowlers);
      console.log('format', format);
      let matchFormat = ['Test', 'TEST'];
      format = matchFormat.includes(format) ? 'Test Match' : format;
      let bowlPoints = 0;
      let wicketPoints = 0;
      let wicketBonusPoints = 0;
      let maidenOverPoints = 0;
      let erPoints = 0;
      let fantasyPoints = await model.fantasyPoints.findOne({ format: format });
      let point_system = fantasyPoints?.point_system || [];
      let fantasyPointData = [];
      if (point_system.length > 0) {
        fantasyPointData = point_system.find((bowl) => bowl.category == 'Bowling');
        fantasyPointData = fantasyPointData?.points_data || [];
      }
      for (let fantasyPoint of fantasyPointData) {
        if (fantasyPoint.points_type == 'Wicket' && bowlers?.wickets > 0) {
          bowlPoints += +fantasyPoint.points * +bowlers?.wickets;
          wicketPoints = +fantasyPoint.points * +bowlers?.wickets;
        }
        if (fantasyPoint.points_type == '2 Wicket Bonus' && bowlers?.wickets >= 2) {
          bowlPoints += +fantasyPoint.points;
          wicketBonusPoints += +fantasyPoint.points;
        }
        if (fantasyPoint.points_type == '3 Wicket Bonus' && bowlers?.wickets >= 3) {
          bowlPoints += +fantasyPoint.points;
          wicketBonusPoints += +fantasyPoint.points;
        }
        if (fantasyPoint.points_type == '4 Wicket Bonus' && bowlers?.wickets >= 4) {
          bowlPoints += +fantasyPoint.points;
          wicketBonusPoints += +fantasyPoint.points;
        }
        if (fantasyPoint.points_type == '5 Wicket Bonus' && bowlers?.wickets >= 5) {
          bowlPoints += +fantasyPoint.points;
          wicketBonusPoints += +fantasyPoint.points;
        }
        if (fantasyPoint.points_type == 'Maiden Over' && bowlers?.maidens > 0) {
          bowlPoints += +fantasyPoint.points * +bowlers?.maidens;
          maidenOverPoints = +fantasyPoint.points * +bowlers?.maidens;
        }
      }
      if (isMatchFinished) {
        fantasyPointData = [];
        if (point_system.length > 0) {
          fantasyPointData = point_system.find((bowl) => bowl.category == 'Economy Rate');
          fantasyPointData = fantasyPointData?.points_data || [];
        }
        let economy = bowlers?.economy;
        for (let i = 0; i < fantasyPointData.length; i++) {
          if (0 == i) {
            let ecrate = fantasyPointData[i].text.split(' ')[3]
            if (economy < +ecrate) {
              bowlPoints += +fantasyPointData[i].points;
              erPoints = +fantasyPointData[i].points;
              break;
            }
          } else if (fantasyPointData.length - 1 == i) {
            let ecrate = fantasyPointData[i].text.split(' ')[3]
            if (economy > +ecrate) {
              bowlPoints += +fantasyPointData[i].points;
              erPoints = +fantasyPointData[i].points;
              break;
            }
          } else {
            let ecrate1 = fantasyPointData[i].text.split(' ')[0]
            let ecrate2 = fantasyPointData[i].text.split(' ')[5]
            if (economy > +ecrate1 && economy < +ecrate2) {
              bowlPoints += +fantasyPointData[i].points;
              erPoints = +fantasyPointData[i].points;
              break;
            }
          }
        }
      }
      let playersData = await model.matchPlayers.findOne({ matchId: matchId });
      let bowlerId = bowlers?.bowlerId;
      let update = {};
      let isPointReset = playersData?.teams[bowlTeamId]?.players[bowlerId]?.isPointReset || false;
      let points = isPointReset ? playersData.teams[bowlTeamId].players[bowlerId]?.points || 4 : 4;
      points = points + +bowlPoints;
      let kyepoint = `teams.${bowlTeamId}.players.${bowlerId}.points`;
      update = { [kyepoint]: +points }
      if (!isPointReset) {
        let updateData = {};
        let isPointResetkye = `teams.${bowlTeamId}.players.${bowlerId}.isPointReset`;
        updateData[isPointResetkye] = true;
        let catchesCountKye = `teams.${bowlTeamId}.players.${bowlerId}.catchesCount`;
        updateData[catchesCountKye] = 0;
        let catchesPointskye = `teams.${bowlTeamId}.players.${bowlerId}.catchesPoints`;
        updateData[catchesPointskye] = 0;
        let runsKye = `teams.${bowlTeamId}.players.${bowlerId}.runs`;
        updateData[runsKye] = 0;
        let runsPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.runsPoints`;
        updateData[runsPointsKye] = 0;
        let runsBonusPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.runsBonusPoints`;
        updateData[runsBonusPointsKye] = 0;
        let foursKye = `teams.${bowlTeamId}.players.${bowlerId}.fours`;
        updateData[foursKye] = 0;
        let foursPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.foursPoints`;
        updateData[foursPointsKye] = 0;
        let sixesKye = `teams.${bowlTeamId}.players.${bowlerId}.sixes`;
        updateData[sixesKye] = 0;
        let sixesPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.sixesPoints`;
        updateData[sixesPointsKye] = 0;
        let srKye = `teams.${bowlTeamId}.players.${bowlerId}.sr`;
        updateData[srKye] = 0;
        let srPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.srPoints`;
        updateData[srPointsKye] = 0;
        let duckKye = `teams.${bowlTeamId}.players.${bowlerId}.duck`;
        updateData[duckKye] = 'No';
        let duckPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.duckPoints`;
        updateData[duckPointsKye] = 0;
        let wicketsKye = `teams.${bowlTeamId}.players.${bowlerId}.wickets`;
        updateData[wicketsKye] = 0;
        let wicketsPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.wicketsPoints`;
        updateData[wicketsPointsKye] = 0;
        let wicketsBonusKye = `teams.${bowlTeamId}.players.${bowlerId}.wicketBonus`;
        updateData[wicketsBonusKye] = 0;
        let wicketsBonusPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.wicketBonusPoints`;
        updateData[wicketsBonusPointsKye] = 0;
        let maidenOverKye = `teams.${bowlTeamId}.players.${bowlerId}.maidenOver`;
        updateData[maidenOverKye] = 0;
        let maidenOverPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.maidenOverPoints`;
        updateData[maidenOverPointsKye] = 0;
        let erKye = `teams.${bowlTeamId}.players.${bowlerId}.er`;
        updateData[erKye] = 0;
        let erPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.erPoints`;
        updateData[erPointsKye] = 0;
        let catchBonusKye = `teams.${bowlTeamId}.players.${bowlerId}.catchBonus`;
        updateData[catchBonusKye] = 'No';
        let catchBonusPointskye = `teams.${bowlTeamId}.players.${bowlerId}.catchBonusPoints`;
        updateData[catchBonusPointskye] = 0;
        let runOutStumpingKye = `teams.${bowlTeamId}.players.${bowlerId}.runOutStumping`;
        updateData[runOutStumpingKye] = 0;
        let runOutStumpingPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.runOutStumpingPoints`;
        updateData[runOutStumpingPointsKye] = 0;
        let playerOfMatchKye = `teams.${bowlTeamId}.players.${bowlerId}.playerOfMatch`;
        updateData[playerOfMatchKye] = 'No';
        let playerOfMatchPointsKye = `teams.${bowlTeamId}.players.${bowlerId}.playerOfMatchPoints`;
        updateData[playerOfMatchPointsKye] = 0;
        let ballsFacedKye = `teams.${bowlTeamId}.players.${bowlerId}.ballsFaced`;
        updateData[ballsFacedKye] = 'No';
        let ballsFacedPointKye = `teams.${bowlTeamId}.players.${bowlerId}.ballsFacedPoint`;
        updateData[ballsFacedPointKye] = 0;
        let oversBowledKye = `teams.${bowlTeamId}.players.${bowlerId}.oversBowled`;
        updateData[oversBowledKye] = 0;
        let oversBowledPointKye = `teams.${bowlTeamId}.players.${bowlerId}.oversBowledPoint`;
        updateData[oversBowledPointKye] = 0;
        let isPlayingKye = `teams.${bowlTeamId}.players.${bowlerId}.isPlaying`;
        updateData[isPlayingKye] = 1;
        await model.matchPlayers.updateOne({ matchId: matchId }, { $set: updateData });
      }
      if (+bowlers?.wickets > 0) {
        let wicketskye = `teams.${bowlTeamId}.players.${bowlerId}.wickets`;
        update[wicketskye] = +bowlers?.wickets;
        let wicketsPointskye = `teams.${bowlTeamId}.players.${bowlerId}.wicketsPoints`;
        update[wicketsPointskye] = +wicketPoints;
        let wicketBonusskye = `teams.${bowlTeamId}.players.${bowlerId}.wicketBonus`;
        update[wicketBonusskye] = +bowlers?.wickets;
        let wicketBonusPointsskye = `teams.${bowlTeamId}.players.${bowlerId}.wicketBonusPoints`;
        update[wicketBonusPointsskye] = +wicketBonusPoints;
      }
      if (+bowlers?.maidens > 0) {
        let maidenOverkye = `teams.${bowlTeamId}.players.${bowlerId}.maidenOver`;
        update[maidenOverkye] = +bowlers?.maidens;
        let maidenOverPointskye = `teams.${bowlTeamId}.players.${bowlerId}.maidenOverPoints`;
        update[maidenOverPointskye] = +maidenOverPoints;
      }
      let erkye = `teams.${bowlTeamId}.players.${bowlerId}.er`;
      update[erkye] = +bowlers?.economy;
      if (+erPoints != 0) {
        let erPointskye = `teams.${bowlTeamId}.players.${bowlerId}.erPoints`;
        update[erPointskye] = +erPoints
      }
      if (+bowlers?.overs > 0) {
        let oversBowledkye = `teams.${bowlTeamId}.players.${bowlerId}.oversBowled`;
        update[oversBowledkye] = +bowlers?.overs
      }

      console.log('update=============', JSON.stringify(update), null, 2);
      let updateBowlerPlayers = await model.matchPlayers.findOneAndUpdate({ matchId: matchId }, { $set: update });
      if (updateBowlerPlayers && points && isParticipated) {
        let matchData = {
          matchId: matchId,
          teamId: bowlTeamId,
          playerId: bowlerId,
          points: points,
          credit_points: updateBowlerPlayers.teams[bowlTeamId].players[bowlerId].credit_points,
          average: updateBowlerPlayers.teams[bowlTeamId].players[bowlerId].average
        }
        // module.pointsUpdateOnTeamPlayers(matchData);
        module.pointsUpdateOnTeamPlayers(matchData).catch((err) => {
          console.error('catche error in pointsUpdateOnTeamPlayers:', err)
        });
      }
      return {
        bowlPoints: bowlPoints,
        wicketPoints: wicketPoints,
        wicketBonusPoints: wicketBonusPoints,
        maidenOverPoints: maidenOverPoints,
        erPoints: erPoints,
      }
    } catch (error) {
      console.log("catch error in bowlingPointSystem:", error);
      return 0;
    }
  }

  module.checkSeriesName = async function (matchSeriesName, playerSeriesName) {
    try {
      let msn = matchSeriesName.split(" ").slice(0, -1).join(" ").toLowerCase();
      let psn = playerSeriesName.split(" ").slice(0, -1).join(" ").toLowerCase();
      let isMatch = false;
      if (msn == psn) {
        isMatch = true;
      }
      return isMatch;
    } catch (error) {
      console.log('Catch Error in checkSeriesName:', error);
      return false;
    }
  }

  module.checkWeightage = async function (seriesName, matchType) {
    try {
      let word = [];
      let checkType = ['Women', 'women'];
      if (checkType.includes(matchType)) {
        word = [
          "tour of",
          "Asia Cup",
          "Big Bash League",
          "BBL",
          "CSA",
          "IPL",
          "Indian Premier League",
          "PSL",
          "Pakistan Super League",
          "ICC",
          "International",
          "SA20",
          "T20I",
          "CPL",
          "Caribbean Premier League",
          "Bangladesh Premier League",
          "Lanka Premier League"
        ];
      } else {
        word = [
          "ACC",
          "Asia Cup",
          "Big Bash League",
          "BBL",
          "CSA",
          "IPL",
          "Indian Premier League",
          "PSL",
          "Pakistan Super League",
          "ICC",
          "International",
          "SA20",
          "T20I",
          "CPL",
          "Caribbean Premier League",
          "Bangladesh Premier League",
          "Lanka Premier League"
        ];
      }
      let found = word.some(word => seriesName.includes(word));
      return found;
    } catch (error) {
      console.log('Catch Error in checkWeightage:', error);
      return false;
    }
  }

  return module
};

async function detectText(imgUrl) {
  console.log('imgUrl detectText:', imgUrl)
  let text = ["ct)", "ct", "cb", "cb)", "ct)\n"]
  let result = await Tesseract.recognize(imgUrl, 'eng');
  console.log('result detectText:', result?.data?.text)
  return text.includes(result.data.text);
}

const DEFAULT_PLAYER_DATA = {
  points: 0,
  credit_points: 0,
  average: 0,
  playerStatus: 0,
  playerPerformance: 0,
  isPlaying: 2,
  catchesCount: 0,
  catchesPoints: 0,
  runs: 0,
  runsPoints: 0,
  runsBonusPoints: 0,
  fours: 0,
  foursPoints: 0,
  sixes: 0,
  sixesPoints: 0,
  sr: 0,
  srPoints: 0,
  duck: 'No',
  duckPoints: 0,
  wickets: 0,
  wicketsPoints: 0,
  lbw: 0,
  lbwPoints: 0,
  wicketBonus: 0,
  wicketBonusPoints: 0,
  maidenOver: 0,
  maidenOverPoints: 0,
  er: 0,
  erPoints: 0,
  catchBonus: 'No',
  catchBonusPoints: 0,
  runOutStumping: 0,
  runOutStumpingPoints: 0,
  playerOfMatch: 'No',
  playerOfMatchPoints: 0,
  ballsFaced: 0,
  ballsFacedPoint: 0,
  oversBowled: 0,
  oversBowledPoint: 0,
  rank: 0,
  isPointReset: false,
};

// Optimized mapPlayers function
async function mapPlayers(players, isPlaying) {
  return players.reduce((acc, cur) => {
    acc[cur.id] = {
      ...cur,
      ...DEFAULT_PLAYER_DATA,
      isPlaying,
      points: isPlaying === 1 ? 4 : DEFAULT_PLAYER_DATA.points, // Set initial points for Playing XI
    };
    return acc;
  }, {});
}