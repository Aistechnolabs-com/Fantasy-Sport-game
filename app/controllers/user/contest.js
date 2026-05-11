const { toObjId } = require("../../../helper/helper.js");

const jwt = require("jsonwebtoken");
const {
  getSingleMatch,
  getMatchScoreCard,
  getLeanbackMatches,
  getMatchesOvers,
  getSingleMatchWithDetails,
  getMatchesCommentaries
} = require("./../../utils/cricketAPI.js");
const mongoose = require('mongoose');
const moment = require('moment');
const helper = require("../../../helper/helper.js");
const jwtPrivateKey = process.env.jwtPrivateKey;

module.exports = (io, services, model) => {
  let controllers = require("./contestCreation.js")(io, services, model);

  const module = {};
  // list contests
  module.contestList = async (req, res) => {
    try {
      const { match_id } = req.body;
      console.log("🚀 ~ module.contestList= ~ match_id:", match_id)
      const findBy = {
        "match_details.matchInfo.matchId": match_id,
        active_status: true,
        isDeleted: false,
        isRefunded: false
      };

      // console.log("🚀 ~ module.contestList= ~ findBy:", findBy)
      // if (contest_category) {
      //   findBy.contest_category = contest_category;
      // }
      // get players and match details
      const matchDetail = await model.contest.findOne(findBy);
      let matchDetails = {};
      let details = await model.matchInfo.findOne({ matchId: match_id })
      let tossResults = '';
      let isEmpty = (obj) => Object.keys(obj).length === 3;
      if (['rain', 'delay'].includes(details?.data?.matchInfo?.state)) {
        tossResults = details?.data?.matchInfo?.status;
      } else if (details?.data?.matchInfo?.tossResults && isEmpty(details?.data?.matchInfo?.tossResults)) {
        let decision = details?.data?.matchInfo?.tossResults.decision == 'Bowling' ? 'bowl' : 'bat';
        tossResults = `${details?.data?.matchInfo?.tossResults.tossWinnerName} opt to ${decision}`;
      }

      if (matchDetail) {
        matchDetails = {
          // key: matchDetail?.key,
          matchId: matchDetail?.match_details?.matchInfo?.matchId,
          // name: matchDetail?.name,
          // short_name: matchDetail?.short_name,
          start_at: matchDetail?.match_details?.matchInfo?.matchStartTimestamp,
          team1: matchDetail?.match_details?.matchInfo?.team1,
          team2: matchDetail?.match_details?.matchInfo?.team2,
          tossResult: tossResults
        };
        delete matchDetails.team1.playerDetails;
        delete matchDetails.team2.playerDetails;
      }

      const contestData = await model.contest.find(findBy).lean();
      // console.log("🚀 ~ module.contestList= ~ contestData:", contestData)
      // const contestData = await model.contest.find({}).lean();
      let contestListData = [];
      let contestCatId = 1
      for (let i = 0; i < contestData.length; i++) {
        if (contestData[i].joinCount >= contestData[i].contest_size && contestData[i]?.participate_type == 'limit') {
          continue;
        }
        // total prize
        let total_prize = contestData[i].estimated_price_pool;
        // spots count
        const participants = await model.contestParticipants.countDocuments({
          contest_id: contestData[i]._id,
        });

        let spots_used = participants;
        let contestCat = contestData[i].contest_category;
        let findContest = contestListData.findIndex(
          (con) => con.title == contestCat
        );
        if (contestData[i]?.participate_type == 'no_limit' && contestData[i].joinCount >= contestData[i].contest_size) {
          contestData[i].contest_size = contestData[i].joinCount + 1;
        }
        if (findContest > -1) {
          if (!contestListData[findContest].contests) {
            contestListData[findContest].contests = [];
          }
          contestListData[findContest].contests.push({
            ...contestData[i],
            total_prize,
            spots_used: spots_used,
          });
        } else {
          contestListData.push({
            id:
              contestCat == "Big"
                ? 1
                : contestCat == "Small"
                  ? 2
                  : contestCat == "Head 2 Head"
                    ? 3
                    : 4,
            title: contestCat,
            contests: [
              { ...contestData[i], total_prize, spots_used: spots_used },
            ],
          });
          // contestCatId++
        }
      }
      contestListData.sort((a, b) => a.id - b.id);
      return res.status(200).send({
        status: "success",
        message: "Contest list",
        data: {
          matchDetails: matchDetails,
          contestList: contestListData,
        },
      });
    } catch (error) {
      console.log("Catch error in contestList:", error);
      return res.status(400).send({
        status: "error",
        message: error.message || "Error while fetching contest list!",
      });
    }
  };

  // contest details
  // module.contestDetails = async (req, res) => {
  //   try {
  //     const { contestId } = req.params;
  //     console.log("contestDetails req.params:", contestId);
  //     let loggedInUserId;
  //     // let roanuzApiToken = await utils.getRoanuzAuthToken();
  //     const authToken = req.headers.authorization?.split(" ")?.[1];
  //     if (authToken) {
  //       const verifyToken = jwt.verify(authToken, jwtPrivateKey);
  //       if (verifyToken) {
  //         // const user = await model.user.findOne({ _id: verifyToken.userId });
  //         loggedInUserId = verifyToken.userId;
  //       }
  //     }

  //     // const loggedInUserId = req.userId
  //     const user = await model.user.findById(loggedInUserId);
  //     const contestDetails = await model.contest.findById(contestId).lean();
  //     // console.log("🚀 ~ module.contestDetails= ~ contestDetails:*********", contestDetails)

  //     // console.log("user -- ", user);
  //     if (contestDetails) {
  //       const matchKey = contestDetails?.match_details?.matchInfo?.matchId;
  //       // get players and match details
  //       // const matchDetail = await getSingleMatch(matchKey);
  //       const matchDetail = contestDetails.match_details?.matchInfo;
  //       let MatchDetailList = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchKey }, null, { sort: { _id: -1 } });
  //       let isStart = false;
  //       if (MatchDetailList || contestDetails?.contest_status == 'Finished') {
  //         isStart = true;
  //       }else {
  //         contestDetails.contest_status = 'Upcoming';
  //       }

  //       // let matchDetails = {};
  //       let players = [];
  //       contestDetails.total_prize = parseFloat(parseFloat(contestDetails.estimated_price_pool).toFixed(2));
  //       if (contestDetails?.participate_type == 'no_limit' && contestDetails.joinCount >= contestDetails.contest_size) {
  //         contestDetails.contest_size = contestDetails.joinCount + 1;
  //       }

  //       // all participants of contest
  //       let participants = await model.contestParticipants
  //         .find({
  //           contest_id: contestDetails._id,
  //         })
  //         .populate({
  //           path: "user_id",
  //         })
  //         .lean();
  //       // console.log("🚀 ~ module.contestDetails= ~ participants:------", participants)
  //       // console.log('participants',participants);
  //       let total_win_prize = 0;
  //       let spots_used = 0;
  //       participants.forEach((part) => {
  //         if (
  //           part.user_id?._id &&
  //           part.user_id?._id.toString() === user?._id?.toString()
  //         ) {
  //           total_win_prize += part.win_prize;
  //         }
  //       });
  //       contestDetails.total_win_prize = parseFloat(parseFloat(total_win_prize).toFixed(2));

  //       let user_teams = [];

  //       let activeFirstParticipants = [];
  //       for (let i = 0; i < participants.length; i++) {
  //         let user_team = {};
  //         if (
  //           participants[i].user_id?._id &&
  //           participants[i].user_id?._id.equals(user?._id)
  //         ) {
  //           // console.log("participants in if", user?._id.toString());
  //           user_teams.push({
  //             team_name: participants[i].team_name,
  //             player_list: participants[i].player_list,
  //             points: participants[i].points,
  //             rank: participants[i].rank,
  //             win_prize: parseFloat(parseFloat(participants[i].win_prize).toFixed(2)),
  //           });
  //           user_team = {
  //             id: participants[i]._id,
  //             team_name: participants[i].team_name,
  //             player_list: participants[i].player_list,
  //             profile_image: participants[i].user_id.profile_image,
  //             userId: user?._id?.toString(),
  //             isLoggedIn: true,
  //             points: participants[i].points,
  //             rank: participants[i].rank,
  //             win_prize: parseFloat(parseFloat(participants[i].win_prize).toFixed(2))
  //           };
  //           spots_used++;
  //         } else {
  //           user_team = {
  //             id: participants[i]._id,
  //             team_name: participants[i].team_name,
  //             player_list: participants[i].player_list,
  //             profile_image:
  //               participants[i].user_id.profile_image || "user.jpeg",
  //             userId: participants[i].user_id?._id?.toString(),
  //             isLoggedIn: false,
  //             points: participants[i].points,
  //             rank: participants[i].rank,
  //             win_prize: parseFloat(parseFloat(participants[i].win_prize).toFixed(2))
  //           };
  //           spots_used++;
  //         }
  //         activeFirstParticipants.push(user_team);
  //         if (isStart) {
  //           activeFirstParticipants.sort((a, b) => a.rank - b.rank);
  //         } else {
  //           activeFirstParticipants.sort((a, b) => a.id - b.id);
  //         }
  //       }
  //       user_teams.sort((a, b) => a.rank - b.rank);
  //       let completeMatchDetail;
  //       let team1Scor;
  //       let team2Scor;
  //       let isByQuery = false
  //       if (contestDetails.contest_status == "Finished" || contestDetails.contest_status == "Ongoing") {
  //         // completeMatchDetail = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchKey }, null, { sort: { _id: -1 } });
  //         // // console.log({completeMatchDetail});
  //         // if (completeMatchDetail && completeMatchDetail?.data?.matchScoreDetails) {
  //         //   isByQuery = true;
  //         //   console.log('if', isByQuery);
  //         //   let inningsScoreList1 = completeMatchDetail?.data?.matchScoreDetails?.inningsScoreList[0];
  //         //   let inningsScoreList2 = completeMatchDetail?.data?.matchScoreDetails?.inningsScoreList[1];
  //         //   team1Scor = {
  //         //     run: matchDetail.team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.score : inningsScoreList2?.score || 0,
  //         //     wicket: matchDetail.team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.wickets : inningsScoreList2?.wickets || 0,
  //         //     over: matchDetail.team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.overs : inningsScoreList2?.overs || 0
  //         //   };
  //         //   team2Scor = {
  //         //     run: matchDetail.team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.score : inningsScoreList2?.score || 0,
  //         //     wicket: matchDetail.team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.wickets : inningsScoreList2?.wickets || 0,
  //         //     over: matchDetail.team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.overs : inningsScoreList2?.overs || 0
  //         //   };
  //         // } else {
  //           // contestDetails.contest_status = completeMatchDetail ? contestDetails.contest_status : 'Upcoming'
  //           completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchKey })
  //           if (completeMatchDetail) {
  //             completeMatchDetail = completeMatchDetail?.data;
  //           } else {
  //             completeMatchDetail = await getMatchScoreCard(matchKey);
  //           }
  //           if (completeMatchDetail?.scoreCard.length > 2) {
  //             let tm1;
  //             let tm2;
  //             for (let i = 0; i < completeMatchDetail?.scoreCard.length; i++) {
  //               if ([1, 3, 5].includes(completeMatchDetail?.scoreCard[i]?.inningsId)) {
  //                 tm1 = completeMatchDetail?.scoreCard[i]?.scoreDetails;
  //                 tm1.batTeamId = completeMatchDetail?.scoreCard[i]?.batTeamDetails?.batTeamId || 0;
  //               }
  //               if ([2, 4, 6].includes(completeMatchDetail?.scoreCard[i]?.inningsId)) {
  //                 tm2 = completeMatchDetail?.scoreCard[i]?.scoreDetails;
  //                 tm2.batTeamId = completeMatchDetail?.scoreCard[i]?.batTeamDetails?.batTeamId || 0;
  //               }
  //             }
  //             team1Scor = {
  //               batTeamId: tm1?.batTeamId || 0,
  //               run: tm1?.runs || 0,
  //               wicket: tm1?.wickets || 0,
  //               over: tm1?.overs || 0
  //             };
  //             team2Scor = {
  //               batTeamId: tm2?.batTeamId || 0,
  //               run: tm2?.runs || 0,
  //               wicket: tm2?.wickets || 0,
  //               over: tm2?.overs || 0
  //             };
  //           } else {
  //             team1Scor = {
  //               batTeamId: completeMatchDetail?.scoreCard[0]?.batTeamDetails?.batTeamId || 0,
  //               run: completeMatchDetail?.scoreCard[0]?.scoreDetails?.runs || 0,
  //               wicket: completeMatchDetail?.scoreCard[0]?.scoreDetails?.wickets || 0,
  //               over: completeMatchDetail?.scoreCard[0]?.scoreDetails?.overs || 0
  //             };
  //             team2Scor = {
  //               batTeamId: completeMatchDetail?.scoreCard[1]?.batTeamDetails?.batTeamId || 0,
  //               run: completeMatchDetail?.scoreCard[1]?.scoreDetails?.runs || 0,
  //               wicket: completeMatchDetail?.scoreCard[1]?.scoreDetails?.wickets || 0,
  //               over: completeMatchDetail?.scoreCard[1]?.scoreDetails?.overs || 0
  //             };
  //           }
  //         // }
  //       }

  //       let details = await model.matchInfo.findOne({ matchId: matchKey })
  //       let tossResults = '';
  //       let isEmpty = (obj) => Object.keys(obj).length === 3;
  //       if (['rain','delay'].includes(details?.data?.matchInfo?.state)) {
  //         tossResults = details?.data?.matchInfo?.status;
  //       } else if (details?.data?.matchInfo?.tossResults && isEmpty(details?.data?.matchInfo?.tossResults)) {
  //         let decision = details?.data?.matchInfo?.tossResults.decision == 'Bowling' ? 'bowl' : 'bat';
  //         tossResults = `${details?.data?.matchInfo?.tossResults.tossWinnerName} opt to ${decision}`;
  //       }
  //       matchDetail.tossResult = tossResults;

  //       if (team1Scor && team2Scor) {
  //         matchDetail.matchStatus = isByQuery ? completeMatchDetail?.data?.matchScoreDetails?.customStatus : completeMatchDetail.status;
  //         matchDetail.team1.scorecard = team1Scor.batTeamId == matchDetail.team1.id ? team1Scor : team2Scor;
  //         matchDetail.team2.scorecard = team2Scor.batTeamId == matchDetail.team2.id ? team2Scor : team1Scor;
  //       }
  //       delete matchDetail?.team2?.playerDetails;
  //       delete matchDetail?.team1?.playerDetails;
  //       delete matchDetail?.livestreamEnabledGeo;
  //       delete matchDetail?.venue;
  //       delete matchDetail?.series;
  //       delete matchDetail?.umpire1;
  //       delete matchDetail?.umpire2;
  //       delete matchDetail?.referee;
  //       delete matchDetail?.tossResults;
  //       delete matchDetail?.result;
  //       delete matchDetail?.matchKey;

  //       // console.log('user_teams',user_teams);
  //       contestDetails.user_teams = user_teams;
  //       contestDetails.spots_used = spots_used; // participants.length
  //       contestDetails.match_details = matchDetail;
  //       contestDetails.all_participants = activeFirstParticipants;
  //       contestDetails.contest_status = contestDetails.contest_status == "Finished" ? "Completed" : contestDetails.contest_status;
  //       // contestDetails.playersData = players;

  //       let lastCreatedTeam = [];
  //       let lastParticipated = await model.contestParticipants.findOne({
  //           user_id: user?._id,
  //           match_id: matchKey,
  //         }, null, { sort: { _id: -1 } })
  //         if(lastParticipated){
  //           lastCreatedTeam = lastParticipated?.player_list.map((item)=>{
  //             const {multiplier, ...restData}=item || {}
  //             return {...restData, contest_id:contestId}
  //           })
  //         }
  //       return res.status(200).send({
  //         status: "success",
  //         message: "Contest Details",
  //         data: {
  //           contestDetails,
  //           lastCreatedTeam
  //         },
  //       });
  //     } else {
  //       return res.status(400).send({
  //         status: "error",
  //         message: "No contest found!",
  //       });
  //     }
  //   } catch (error) {
  //     console.log("catch error in contestDetails", error);
  //     return res.status(400).send({
  //       status: "error",
  //       message: error.message,
  //     });
  //   }
  // };

  module.contestDetails = async (req, res) => {
    try {
      const { contestId } = req.params;
      const authToken = req.headers.authorization?.split(" ")?.[1];

      let loggedInUserId;
      if (authToken) {
        const verifyToken = jwt.verify(authToken, jwtPrivateKey);
        if (verifyToken?.userId) loggedInUserId = verifyToken.userId;
      }

      const user = await model.user.findById(loggedInUserId);
      const contestDetails = await model.contest.findById(contestId).lean();
      if (!contestDetails) {
        return res.status(400).send({ status: "error", message: "No contest found!" });
      }
      let team1Scor = {}, team2Scor = {}, isByQuery = false;
      const matchKey = contestDetails?.match_details?.matchInfo?.matchId;
      const matchDetail = contestDetails.match_details?.matchInfo;
      // const MatchDetailList = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchKey }, null, { sort: { _id: -1 } });
      let completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchKey });
      completeMatchDetail = completeMatchDetail?.data || await getMatchScoreCard(matchKey);
      const scoreCard = completeMatchDetail?.scoreCard || [];

      let isStart = Boolean(scoreCard.length > 0 || contestDetails?.contest_status === 'Finished');
      if (!isStart) contestDetails.contest_status = 'Upcoming';

      contestDetails.total_prize = parseFloat(contestDetails.estimated_price_pool || 0).toFixed(2);
      if (contestDetails.participate_type === 'no_limit' && contestDetails.joinCount >= contestDetails.contest_size) {
        contestDetails.contest_size = contestDetails.joinCount + 1;
      }

      const participants = await model.contestParticipants.find({ contest_id: contestDetails._id }).populate("user_id").lean();
      const userParticipants = participants.filter(p => p.user_id?._id?.toString() === user?._id?.toString());

      contestDetails.total_win_prize = parseFloat(userParticipants.reduce((acc, part) => acc + (part.win_prize || 0), 0).toFixed(2));

      const user_teams = userParticipants.map(p => ({
        team_name: p.team_name,
        player_list: p.player_list,
        points: p.points,
        rank: p.rank,
        win_prize: parseFloat((p.win_prize || 0).toFixed(2))
      }));

      let activeFirstParticipants = participants.map(p => ({
        id: p._id,
        team_name: p.team_name,
        player_list: p.player_list,
        profile_image: p.user_id?.profile_image || "user.jpeg",
        userId: p.user_id?._id?.toString(),
        isLoggedIn: p.user_id?._id?.toString() === user?._id?.toString(),
        points: p.points,
        rank: p.rank,
        win_prize: parseFloat((p.win_prize || 0).toFixed(2))
      }));

      const sortBy = isStart ? 'rank' : 'id';
      activeFirstParticipants.sort((a, b) => a[sortBy] - b[sortBy]);
      user_teams.sort((a, b) => a.rank - b.rank);


      if (["Finished", "Ongoing"].includes(contestDetails.contest_status)) {

        if (scoreCard.length > 2) {
          const tm1Innings = scoreCard.find(i => [1, 3, 5].includes(i.inningsId));
          const tm2Innings = scoreCard.find(i => [2, 4, 6].includes(i.inningsId));

          const createScore = (inning) => ({
            batTeamId: inning?.batTeamDetails?.batTeamId || 0,
            run: inning?.scoreDetails?.runs || 0,
            wicket: inning?.scoreDetails?.wickets || 0,
            over: inning?.scoreDetails?.overs || 0
          });

          team1Scor = createScore(tm1Innings);
          team2Scor = createScore(tm2Innings);
        } else {
          [team1Scor, team2Scor] = scoreCard.map(inning => ({
            batTeamId: inning?.batTeamDetails?.batTeamId || 0,
            run: inning?.scoreDetails?.runs || 0,
            wicket: inning?.scoreDetails?.wickets || 0,
            over: inning?.scoreDetails?.overs || 0
          }));
        }
      }

      const matchInfo = await model.matchInfo.findOne({ matchId: matchKey });
      let tossResults = '';
      const toss = matchInfo?.data?.matchInfo?.tossResults || {};
      const state = matchInfo?.data?.matchInfo?.state;

      if (['rain', 'delay'].includes(state)) {
        tossResults = matchInfo?.data?.matchInfo?.status || '';
      } else if (Object.keys(toss).length === 3) {
        const decision = toss.decision === 'Bowling' ? 'bowl' : 'bat';
        tossResults = `${toss.tossWinnerName} opt to ${decision}`;
      }

      matchDetail.tossResult = tossResults;

      if (team1Scor && team2Scor) {
        matchDetail.matchStatus = isByQuery ? completeMatchDetail?.data?.matchScoreDetails?.customStatus : completeMatchDetail?.status;
        matchDetail.team1.scorecard = team1Scor.batTeamId === matchDetail.team1.id ? team1Scor : team2Scor;
        matchDetail.team2.scorecard = team2Scor.batTeamId === matchDetail.team2.id ? team2Scor : team1Scor;
      }

      // Clean up match detail payload
      ['team1', 'team2'].forEach(team => delete matchDetail[team]?.playerDetails);
      ['livestreamEnabledGeo', 'venue', 'series', 'umpire1', 'umpire2', 'referee', 'tossResults', 'result', 'matchKey'].forEach(field => delete matchDetail[field]);

      // Prepare final response
      const lastParticipated = await model.contestParticipants.findOne({ user_id: user?._id, match_id: matchKey }, null, { sort: { _id: -1 } });

      const lastCreatedTeam = lastParticipated?.player_list.map(({ multiplier, ...rest }) => ({
        ...rest,
        contest_id: contestId
      })) || [];

      contestDetails.user_teams = user_teams;
      contestDetails.spots_used = participants.length;
      contestDetails.match_details = matchDetail;
      contestDetails.all_participants = activeFirstParticipants;
      if (contestDetails.contest_status === "Finished") contestDetails.contest_status = "Completed";

      return res.status(200).send({
        status: "success",
        message: "Contest Details",
        data: {
          contestDetails,
          lastCreatedTeam
        },
      });

    } catch (error) {
      console.error("catch error in contestDetails", error);
      return res.status(400).send({
        status: "error",
        message: error.message,
      });
    }
  };


  // module.userContests = async (req, res) => {
  //   try {

  //     console.log("userContests API:", req.body);
  //     const contest_status = req.body.contest_status;
  //     const filterKey = req.body.filterkey;
  //     const loggedInUserId = req.userId;
  //     const user = await model.user.findById(loggedInUserId);
  //     // const user = await model.user.findById("660fe58a78b6672f3ff518fd");
  //     let createdAtFilter = {};
  //     let userContests;
  //     let limit = 10;
  //     switch (filterKey) {
  //       case "recent":
  //         // Filter for documents created within the last 24 hours
  //         // createdAtFilter = { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
  //         const diffTo24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
  //         createdAtFilter = { $gte: diffTo24Hours.valueOf() };
  //         break;
  //       case "this_week":
  //         const startOfWeek = new Date();
  //         startOfWeek.setHours(0, 0, 0, 0);
  //         startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  //         createdAtFilter = { $gte: startOfWeek.valueOf() };
  //         limit = 50;
  //         break;
  //       case "30_days":
  //         // Filter for documents created within the last 30 days
  //         // createdAtFilter = { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
  //         const diffToMonday30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  //         createdAtFilter = { $gte: diffToMonday30.valueOf() };
  //         limit = 100;
  //         break;
  //       case "90_days":
  //         // Filter for documents created within the last 90 days
  //         // createdAtFilter = { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) };
  //         const diffToMonday90 = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); 
  //         createdAtFilter = { $gte: diffToMonday90.valueOf() };
  //         limit = 200;
  //         break;
  //       default:
  //         // No filter or invalid filter key, do nothing
  //         break;
  //     }
  //     console.log("🚀 ~ module.userContests= ~ createdAtFilter:", createdAtFilter)
  //     let match = {
  //       user_teams: { $ne: [] },
  //       active_status: true,
  //       contest_status: contest_status
  //     }
  //     let sortBy = {
  //       'match_details.matchInfo.matchStartTimestamp':1
  //     }
  //     if(contest_status == 'Finished'){
  //       sortBy = {
  //         'match_details.matchInfo.matchStartTimestamp':-1
  //       }
  //     }
  //     let isEmpty = (obj) => Object.keys(obj).length === 0;
  //     if (filterKey != undefined && !isEmpty(createdAtFilter)) {
  //       match = {
  //         user_teams: { $ne: [] },
  //         active_status: true,
  //         contest_status: contest_status,
  //         // createdAt: createdAtFilter, // Apply the createdAt filter if contest_status is "Finished"
  //         'match_details.matchInfo.matchStartTimestamp': createdAtFilter
  //       }
  //     }
  //     console.log('match', JSON.stringify(match, null, 2));
  //     userContests = await model.contest
  //       .aggregate([
  //         {
  //           $lookup: {
  //             from: "contestparticipants",
  //             localField: "_id",
  //             foreignField: "contest_id",
  //             let: { cont_id: "$_id" },
  //             pipeline: [
  //               {
  //                 $match: {
  //                   $expr: {
  //                     $and: [
  //                       { $eq: ["$contest_id", "$$cont_id"] },
  //                       { $eq: ["$user_id", user._id] },
  //                     ],
  //                   },
  //                 },
  //               },
  //               {
  //                 $sort: { rank: -1 }, // Sorting user_teams array by rank in ascending order
  //               },
  //             ],
  //             as: "user_teams",
  //           },
  //         },
  //         {
  //           $match: match,
  //         },
  //         // {
  //         //   $addFields: {
  //         //     // Add match_start_timestamp to the root level for sorting
  //         //     match_start_timestamp: { $ifNull: ["$match_details.match_start_timestamp", new Date(0)] }
  //         //   },
  //         // },
  //         {
  //           $sort: sortBy
  //         },
  //         {
  //           $limit: limit
  //         },
  //         {
  //           $addFields: {
  //             team1: { $arrayElemAt: ["$user_teams.team1", 0] }, // Extracting team1 from user_teams array
  //             team2: { $arrayElemAt: ["$user_teams.team2", 0] }, // Extracting team2 from user_teams array
  //           },
  //         },
  //         {
  //           $project: {
  //             _id: 1,
  //             contest_name: 1,
  //             contest_type: 1,
  //             contest_category: 1,
  //             match_details: 1,
  //             teams_per_user: 1,
  //             contest_size: 1,
  //             entry_fees: 1,
  //             no_of_winners: 1,
  //             admin_profit: 1,
  //             auto_prize_breakdowns: 1,
  //             contest_status: 1,
  //             active_status: 1,
  //             joinCount: 1,
  //             minimumEntry: 1,
  //             estimated_price_pool: 1,
  //             current_pool: 1,
  //             isDeleted: 1,
  //             createdBy: 1,
  //             createdAt: 1,
  //             updatedAt: 1,
  //             __v: 1,
  //             team1: 1,
  //             team2: 1,
  //             user_teams: 1,
  //           },
  //         },
  //       ])
  //       .exec();
  //     // console.log("userContests", userContests);
  //     for (let i = 0; i < userContests.length; i++) {
  //       // console.log("userContests query:", userContests[i].user_teams);
  //       userContests[i].total_prize = parseFloat(parseFloat(userContests[i].estimated_price_pool).toFixed(2));
  //       // all participants of contest
  //       const participants = await model.contestParticipants.countDocuments({
  //         contest_id: userContests[i]._id,
  //       });
  //       // console.log("🚀 ~ module.userContests= ~ participants:*-*-", participants)
  //       let total_teams = participants;
  //       const matchKey = userContests[i].match_details?.matchInfo?.matchId;
  //       let matchDetail = userContests[i].match_details?.matchInfo;

  //       // console.log("🚀 ~ module.userContests= ~ matchDetail:/*/*", matchDetail)
  //       let completeMatchDetail;
  //       let team1Scor;
  //       let team2Scor;
  //       let isByQuery = false
  //       if (contest_status == "Finished" || contest_status == "Ongoing") {
  //         // completeMatchDetail = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': matchKey }, null, { sort: { _id: -1 } });
  //         // if (completeMatchDetail && completeMatchDetail?.data?.matchScoreDetails) {
  //         //   isByQuery = true;
  //         //   // console.log('if', isByQuery);
  //         //   let inningsScoreList1 = completeMatchDetail?.data?.matchScoreDetails?.inningsScoreList[0];
  //         //   let inningsScoreList2 = completeMatchDetail?.data?.matchScoreDetails?.inningsScoreList[1];
  //         //   team1Scor = {
  //         //     run: userContests[i].team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.score : inningsScoreList2?.score || 0,
  //         //     wicket: userContests[i].team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.wickets : inningsScoreList2?.wickets || 0,
  //         //     over: userContests[i].team1.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.overs : inningsScoreList2?.overs || 0
  //         //   };
  //         //   team2Scor = {
  //         //     run: userContests[i].team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.score : inningsScoreList2?.score || 0,
  //         //     wicket: userContests[i].team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.wickets : inningsScoreList2?.wickets || 0,
  //         //     over: userContests[i].team2.id == inningsScoreList1?.batTeamId ? inningsScoreList1?.overs : inningsScoreList2?.overs || 0
  //         //   };
  //         // } else {
  //           completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchKey })
  //           // console.log("🚀 ~ module.userContests= ~ completeMatchDetail:", completeMatchDetail)
  //           if (completeMatchDetail) {
  //             completeMatchDetail = completeMatchDetail?.data;
  //           } else {
  //             completeMatchDetail = await getMatchScoreCard(matchKey);
  //           }
  //           if (completeMatchDetail?.scoreCard.length > 2) {
  //             let tm1;
  //             let tm2;
  //             for (let i = 0; i < completeMatchDetail?.scoreCard.length; i++) {
  //               if ([1, 3, 5].includes(completeMatchDetail?.scoreCard[i]?.inningsId)) {
  //                 tm1 = completeMatchDetail?.scoreCard[i].scoreDetails;
  //                 tm1.batTeamId = completeMatchDetail?.scoreCard[i]?.batTeamDetails?.batTeamId || 0;
  //               }
  //               if ([2, 4, 6].includes(completeMatchDetail?.scoreCard[i]?.inningsId)) {
  //                 tm2 = completeMatchDetail?.scoreCard[i].scoreDetails;
  //                 tm2.batTeamId = completeMatchDetail?.scoreCard[i]?.batTeamDetails?.batTeamId || 0;
  //               }
  //             }
  //             team1Scor = {
  //               batTeamId: tm1?.batTeamId || 0,
  //               run: tm1?.runs || 0,
  //               wicket: tm1?.wickets || 0,
  //               over: tm1?.overs || 0
  //             };
  //             team2Scor = {
  //               batTeamId: tm2?.batTeamId || 0,
  //               run: tm2?.runs || 0,
  //               wicket: tm2?.wickets || 0,
  //               over: tm2?.overs || 0
  //             };
  //           } else {
  //             team1Scor = { 
  //               batTeamId: completeMatchDetail?.scoreCard[0]?.batTeamDetails?.batTeamId || 0,
  //               run: completeMatchDetail?.scoreCard[0]?.scoreDetails?.runs || 0,
  //               wicket: completeMatchDetail?.scoreCard[0]?.scoreDetails?.wickets || 0,
  //               over: completeMatchDetail?.scoreCard[0]?.scoreDetails?.overs || 0
  //             };
  //             team2Scor = {
  //               batTeamId: completeMatchDetail?.scoreCard[1]?.batTeamDetails?.batTeamId || 0,
  //               run: completeMatchDetail?.scoreCard[1]?.scoreDetails?.runs || 0,
  //               wicket: completeMatchDetail?.scoreCard[1]?.scoreDetails?.wickets || 0,
  //               over: completeMatchDetail?.scoreCard[1]?.scoreDetails?.overs || 0
  //             };
  //           }
  //         }
  //       // }
  //       if (matchDetail) {
  //         matchDetail.team2 = userContests[i]?.team2;
  //         matchDetail.team1 = userContests[i]?.team1;
  //       } else {
  //         matchDetail = {};
  //         matchDetail.team2 = userContests[i]?.team2;
  //         matchDetail.team1 = userContests[i]?.team1;
  //       }
  //       if (team1Scor && team2Scor) {
  //         matchDetail.matchStatus = matchDetail?.state == 'abandon'? matchDetail?.status : isByQuery ? completeMatchDetail?.data?.matchScoreDetails?.customStatus : completeMatchDetail.status;
  //         userContests[i].team1.scorecard = team1Scor.batTeamId == userContests[i].team1.id ? team1Scor : team2Scor;
  //         userContests[i].team2.scorecard = team2Scor.batTeamId == userContests[i].team2.id ? team2Scor : team1Scor;
  //       }
  //       if (userContests[i].user_teams.length > 0) {
  //         userContests[i].user_teams = userContests[i].user_teams.sort((a, b) => a.rank - b.rank);
  //       }
  //       let total_win_prize = 0;
  //       userContests[i].user_teams.forEach((team) => {
  //         total_win_prize += team?.win_prize;
  //         team.win_prize = parseFloat(parseFloat(team?.win_prize).toFixed(2));
  //       });
  //       userContests[i].total_win_prize = parseFloat(parseFloat(total_win_prize).toFixed(2));
  //       userContests[i].total_teams = total_teams;
  //       userContests[i].match_details = matchDetail;
  //       userContests[i].contest_status = matchDetail.state == 'abandon'? 'Abandon' : userContests[i].contest_status == 'Finished' ? 'Completed' : userContests[i].contest_status;

  //     }
  //     // console.log("userContests*****************", JSON.stringify(userContests[0], null, 2));

  //     return res.status(200).send({
  //       status: "success",
  //       message: "User Contests",
  //       data: {
  //         userContests,
  //       },
  //     });
  //   } catch (error) {
  //     console.log("🚀 ~ module.userContests= ~ error:", error)
  //     return res.status(200).send({
  //       status: "error",
  //       message: error.message || "Error while getting user contests!",
  //     });
  //   }
  // };

  module.userContests = async (req, res) => {
    try {
      console.log("userContests API:", req.body);
      const { contest_status, filterkey: filterKey } = req.body;
      const loggedInUserId = req.userId;
      const user = await model.user.findById(loggedInUserId);
      const limitMap = { recent: 10, this_week: 50, "30_days": 100, "90_days": 200 };
      const now = Date.now();

      const timeFilters = {
        recent: new Date(now - 24 * 60 * 60 * 1000),
        this_week: (() => {
          const start = new Date(); start.setHours(0, 0, 0, 0);
          start.setDate(start.getDate() - start.getDay());
          return start;
        })(),
        "30_days": new Date(now - 30 * 24 * 60 * 60 * 1000),
        "90_days": new Date(now - 90 * 24 * 60 * 60 * 1000),
      };

      const createdAtFilter = timeFilters[filterKey] ? { $gte: timeFilters[filterKey].valueOf() } : {};
      const limit = limitMap[filterKey] || 10;

      let match = {
        user_teams: { $ne: [] },
        active_status: true,
        contest_status,
        ...(Object.keys(createdAtFilter).length && {
          'match_details.matchInfo.matchStartTimestamp': createdAtFilter,
        })
      };

      const sortBy = {
        'match_details.matchInfo.matchStartTimestamp': contest_status === 'Finished' ? -1 : 1
      };

      const userContests = await model.contest.aggregate([
        {
          $lookup: {
            from: "contestparticipants",
            localField: "_id",
            foreignField: "contest_id",
            let: { cont_id: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$contest_id", "$$cont_id"] },
                      { $eq: ["$user_id", user._id] },
                    ],
                  },
                },
              },
              { $sort: { rank: -1 } },
            ],
            as: "user_teams",
          },
        },
        { $match: match },
        { $sort: sortBy },
        { $limit: limit },
        {
          $addFields: {
            team1: { $arrayElemAt: ["$user_teams.team1", 0] },
            team2: { $arrayElemAt: ["$user_teams.team2", 0] },
          },
        },
        {
          $project: {
            _id: 1, contest_name: 1, contest_type: 1, contest_category: 1,
            match_details: 1, teams_per_user: 1, contest_size: 1, entry_fees: 1,
            no_of_winners: 1, admin_profit: 1, auto_prize_breakdowns: 1, contest_status: 1,
            active_status: 1, joinCount: 1, minimumEntry: 1, estimated_price_pool: 1,
            current_pool: 1, isDeleted: 1, createdBy: 1, createdAt: 1, updatedAt: 1, __v: 1,
            team1: 1, team2: 1, user_teams: 1,
          },
        },
      ]).exec();

      for (const contest of userContests) {
        contest.total_prize = parseFloat(contest.estimated_price_pool.toFixed(2));
        const participants = await model.contestParticipants.countDocuments({ contest_id: contest._id });
        contest.total_teams = participants;

        const matchKey = contest.match_details?.matchInfo?.matchId;
        let matchDetail = contest.match_details?.matchInfo || {};
        let completeMatchDetail;
        let team1Scor = {}, team2Scor = {};
        let isByQuery = false;

        if (["Finished", "Ongoing"].includes(contest_status)) {
          completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': matchKey }) || await getMatchScoreCard(matchKey);
          completeMatchDetail = completeMatchDetail?.data;

          const cards = completeMatchDetail?.scoreCard || [];
          if (cards.length > 2) {
            const tm1Innings = cards.find(c => [1, 3, 5].includes(c.inningsId));
            const tm2Innings = cards.find(c => [2, 4, 6].includes(c.inningsId));

            team1Scor = {
              batTeamId: tm1Innings?.batTeamDetails?.batTeamId || 0,
              run: tm1Innings?.scoreDetails?.runs || 0,
              wicket: tm1Innings?.scoreDetails?.wickets || 0,
              over: tm1Innings?.scoreDetails?.overs || 0
            };

            team2Scor = {
              batTeamId: tm2Innings?.batTeamDetails?.batTeamId || 0,
              run: tm2Innings?.scoreDetails?.runs || 0,
              wicket: tm2Innings?.scoreDetails?.wickets || 0,
              over: tm2Innings?.scoreDetails?.overs || 0
            };
          } else {
            team1Scor = {
              batTeamId: cards[0]?.batTeamDetails?.batTeamId || 0,
              run: cards[0]?.scoreDetails?.runs || 0,
              wicket: cards[0]?.scoreDetails?.wickets || 0,
              over: cards[0]?.scoreDetails?.overs || 0,
            };

            team2Scor = {
              batTeamId: cards[1]?.batTeamDetails?.batTeamId || 0,
              run: cards[1]?.scoreDetails?.runs || 0,
              wicket: cards[1]?.scoreDetails?.wickets || 0,
              over: cards[1]?.scoreDetails?.overs || 0,
            };
          }
        }

        matchDetail.team1 = contest.team1;
        matchDetail.team2 = contest.team2;

        if (team1Scor && team2Scor) {
          const matchStatusFromAPI = completeMatchDetail?.matchScoreDetails?.customStatus || completeMatchDetail?.status;
          matchDetail.matchStatus = matchDetail?.state === 'abandon' ? matchDetail?.status : isByQuery ? matchStatusFromAPI : completeMatchDetail?.status;

          contest.team1.scorecard = team1Scor.batTeamId === contest.team1.id ? team1Scor : team2Scor;
          contest.team2.scorecard = team2Scor.batTeamId === contest.team2.id ? team2Scor : team1Scor;
        }

        contest.user_teams.sort((a, b) => a.rank - b.rank);
        let total_win_prize = contest.user_teams.reduce((sum, team) => {
          team.win_prize = parseFloat(team?.win_prize.toFixed(2));
          return sum + team.win_prize;
        }, 0);

        contest.total_win_prize = parseFloat(total_win_prize.toFixed(2));
        contest.match_details = matchDetail;
        contest.contest_status = matchDetail?.state === 'abandon' ? 'Abandon' : (contest.contest_status === 'Finished' ? 'Completed' : contest.contest_status);
      }

      return res.status(200).send({
        status: "success",
        message: "User Contests",
        data: { userContests },
      });

    } catch (error) {
      console.log("🚀 ~ module.userContests= ~ error:", error);
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting user contests!",
      });
    }
  };

  // user contests
  module.userScores = async (req, res) => {
    try {
      console.log("userScores API:", req.body);
      const status = req.body.status
      const scoresData = await model.match.findOne({ type: status });
      // console.log("🚀 ~ module.userScores= ~ scoresData:", JSON.stringify(scoresData))
      const matchInfo = scoresData?.data?.typeMatches || [];

      let data = [];

      if (status == "live") {
        // Iterate through typeMatches array in the response
        for (let i = 0; i < matchInfo.length; i++) {
          const matchType = matchInfo[i];
          // Iterate through seriesMatches array in each matchType
          for (let j = 0; j < matchType.seriesMatches.length; j++) {
            const seriesMatch = matchType.seriesMatches[j];
            // Extract seriesAdWrapper or seriesAdWrapper from seriesMatches based on availability
            if (seriesMatch.seriesAdWrapper) {
              const seriesData = seriesMatch.seriesAdWrapper;
              // Push seriesData to the data array
              data.push(seriesData);
            }
          }
        }
      } else {
        let matches;
        let filterDataMatchList = [];
        for (let i = 0; i < matchInfo.length; i++) {
          const seriesMatches = matchInfo[i].seriesMatches;
          for (let j = 0; j < seriesMatches.length; j++) {
            if (seriesMatches[j]?.seriesAdWrapper) {
              matches = seriesMatches[j].seriesAdWrapper.matches;
              for (let k = 0; k < matches.length; k++) {
                filterDataMatchList.push(matches[k]);
              }
            }
          }
        }

        // Convert timestamps to date strings and group matches by date
        const groupedMatches = filterDataMatchList.reduce((acc, match) => {
          const endDate = new Date(parseInt(match.matchInfo.endDate));
          const dateString = endDate.toDateString();
          acc[dateString] = acc[dateString] || [];
          acc[dateString].push(match);
          return acc;
        }, {});

        // Sort the groups by date
        const sortedGroups = Object.entries(groupedMatches).sort((a, b) => {
          const dateA = new Date(a[0]);
          const dateB = new Date(b[0]);
          return dateB - dateA; // Sorting in descending order
        });

        // Format the result
        const formattedResult = sortedGroups.map(([datekey, data]) => ({
          datekey,
          data
        }));
        data = formattedResult;
      }

      return res.status(200).send({
        status: "success",
        message: "User Scores",
        data: data,
      });
    } catch (error) {
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting user contests!",
      });
    }
  };

  // scores Info
  module.scoresInfo = async (req, res) => {
    try {
      console.log("scoresInfo API:", req.body);
      const { match_id } = req.body;
      let matchData = await model.matchInfo.findOne({ matchId: match_id })
      if (matchData) {
        matchData = matchData?.data;
      } else {
        matchData = await getSingleMatchWithDetails(match_id);
      }
      delete matchData?.matchInfo?.team1?.playerDetails;
      delete matchData?.matchInfo?.team2?.playerDetails;
      let data = {
        message: matchData?.matchInfo?.status,
        title: matchData?.matchInfo?.series?.name,
        // match: matchInfo?.data?.sub_title,
        // date: moment(matchInfo?.data?.start_at).format("MMM Do YY"),
        // time: moment(matchInfo?.data?.start_at).format('LT'),
        dateAndTime: matchData?.matchInfo?.matchStartTimestamp,
        venue: matchData?.venueInfo,
        umpires: {
          umpire1: matchData?.matchInfo?.umpire1 || {},
          umpire2: matchData?.matchInfo?.umpire2 || {},
          umpire3: matchData?.matchInfo?.umpire3 || {}
        },
        // thirdUmpire: matchInfo?.data?.umpires?.tv_umpires[0]?.name,
        refree: matchData?.matchInfo?.referee,
        // stadium: matchInfo?.data?.venue?.name,
        // city: matchInfo?.data?.venue?.city,
        team: {
          team1: matchData?.matchInfo?.team1,
          team2: matchData?.matchInfo?.team2,
        },
        // capacity: 'N/A'
      }

      return res.status(200).send({
        status: "success",
        message: "Scores Info",
        data: data,
      });
    } catch (error) {
      console.log('catch error in scoresInfo:', error);
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting scoresInfo!",
      });
    }
  };

  // scores Live
  module.scoresLive = async (req, res) => {
    try {
      console.log("scoresLive API:", req.body);
      const { match_id } = req.body;
      let leanBackMatch = await model.leanBackMatch.findOne({ 'data.matchHeader.matchId': match_id }, null, { sort: { _id: -1 } });
      if (leanBackMatch) {
        leanBackMatch = leanBackMatch?.data;
        delete leanBackMatch?.matchHeader;
        delete leanBackMatch?.overSummaryList;
      } else {
        leanBackMatch = await getMatchesCommentaries(match_id);
        if (leanBackMatch) {
          leanBackMatch = leanBackMatch?.miniscore
          delete leanBackMatch?.overSummaryList;
        } else {
          leanBackMatch = {}
        }
      }

      return res.status(200).send({
        status: "success",
        message: "Team Score",
        data: leanBackMatch,
      });
    } catch (error) {
      return res.status(500).send({
        status: "error",
        message: error.message || "Error while getting scoresLive!",
        data: null
      });
    }
  };

  // scores Card
  module.scoresCard = async (req, res) => {
    try {
      console.log("scoresCard API:", req.body);
      const { match_id, team_name } = req.body;
      let liveMatchDetails = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
      if (liveMatchDetails) {
        liveMatchDetails = liveMatchDetails?.data;
      } else {
        liveMatchDetails = await getMatchScoreCard(match_id);
      }
      if (liveMatchDetails) {
        // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
        let matchData = liveMatchDetails?.matchHeader;
        let teamObject = liveMatchDetails?.scoreCard.find(item => item.batTeamDetails.batTeamShortName === team_name);
        // console.log("🚀 ~ module.scoresCard= ~ teamObject:", teamObject)
        let teamOppositeObject = liveMatchDetails?.scoreCard.find(item => item.batTeamDetails.batTeamShortName !== team_name);

        delete teamOppositeObject?.partnershipsData;
        delete teamOppositeObject?.batTeamDetails;
        delete teamOppositeObject?.bowlTeamDetails;
        delete teamOppositeObject?.extrasData;
        delete teamOppositeObject?.ppData;
        delete teamOppositeObject?.wicketsData;
        delete teamObject?.partnershipsData;

        teamObject.oppositeTeamObject = teamOppositeObject
        /* matchData= {
          team1: matchData?.team1 || {}, 
          team2: matchData?.team2 || {}
        }
        teamObject= {
          batTeamDetails: teamObject?.batTeamDetails || {},
          oppositeTeamObject: teamObject?.oppositeTeamObject || {},
          bowlTeamDetails: teamObject?.bowlTeamDetails || {},
          wicketsData: teamObject?.wicketsData || {},
          extrasData: teamObject?.extrasData || {},
        } */
        //  console.log('{ teamObject, matchData }',{ teamObject, matchData });
        return res.status(200).send({
          status: "success",
          message: "live score card",
          data: { teamObject, matchData },
        });
      } else {
        let matchData = {}
        let teamObject = {}
        return res.status(200).send({
          status: "success",
          message: "live score card",
          data: { teamObject, matchData },
        });
      }

    } catch (error) {
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting scoresCard!",
      });
    }
  };

  module.scoresCardDetails = async (req, res) => {
    try {
      console.log("scoresCardDetails API:", req.body);
      const { match_id, team_name } = req.body;
      let liveMatchDetails = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
      if (liveMatchDetails) {
        liveMatchDetails = liveMatchDetails?.data;
      } else {
        liveMatchDetails = await getMatchScoreCard(match_id);
      }
      if (liveMatchDetails) {
        // console.log("🚀 ~ module.scoresCard= ~ liveMatchDetails:", liveMatchDetails)
        let matchData = liveMatchDetails?.matchHeader || {};
        let scoreCard = liveMatchDetails?.scoreCard || [];

        return res.status(200).send({
          status: "success",
          message: "live score card",
          data: { scoreCard, matchData }
        });
      } else {
        let matchData = {}
        let scoreCard = []
        return res.status(200).send({
          status: "success",
          message: "live score card",
          data: { scoreCard, matchData },
        });
      }

    } catch (error) {
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting scoresCardDetails!",
      });
    }
  };

  // Team Players
  module.teamPlayers = async (req, res) => {
    try {
      const { match_id, teamId } = req.body;
      console.log("match_id ,teamId", match_id, teamId);
      const matchInfo = await model.matchPlayers.findOne({ matchId: match_id });

      let PlayingXI = []
      let OnBench = []
      if (matchInfo) {

        const teamsPlayers = matchInfo?.teams ? matchInfo?.teams?.[teamId]?.players : [];
        // console.log("🚀 ~ module.teamPlayers= ~ teamsPlayers:", teamsPlayers)

        Object.entries(teamsPlayers).forEach(([key, val]) => {
          if (val.isPlaying == 1 && !val.isSupportStaff) {
            PlayingXI.push({
              id: val.id,
              name: val.name,
              role: val.role,
              faceImageId: val.faceImageId,
              teamId: val.teamId,
              points: val.points,
              credit_points: val.credit_points,
              average: val.average,
              isPlaying: val.isPlaying
            })
          }
          if (val.isPlaying == 0 && !val.isSupportStaff) {
            OnBench.push({
              id: val.id,
              name: val.name,
              role: val.role,
              faceImageId: val.faceImageId,
              teamId: val.teamId,
              points: val.points,
              credit_points: val.credit_points,
              average: val.average,
              isPlaying: val.isPlaying
            })
          }
        })

        // let alfa = 'a'
        // let matchData = matchInfo?.data;
        // if (matchData.teams.b.key == team_name) {
        //   alfa = 'b'
        // }
        // Object.entries(matchData.squad).forEach(([key, val]) => {
        //   if (key == alfa) {
        //     if (val.playing_xi.length > 0) {
        //       for (let i = 0; i < val.playing_xi.length; i++) {
        //         PlayingXI.push({
        //           name: matchData.players[val.playing_xi[i]].player.name,
        //           role: matchData.players[val.playing_xi[i]].player.seasonal_role,
        //           tournament_key: matchData.tournament.key,
        //           player_key: matchData.players[val.playing_xi[i]].player.key,
        //           association_key: matchData.association.code,
        //         })
        //       }
        //     }
        //     if (val.player_keys.length > 0) {
        //       let player_keys = val.player_keys.filter(function (el) {
        //         return !val.playing_xi.includes(el);
        //       });
        //       for (let i = 0; i < player_keys.length; i++) {
        //         OnBench.push({
        //           name: matchData.players[player_keys[i]].player.name,
        //           role: matchData.players[player_keys[i]].player.seasonal_role,
        //           tournament_key: matchData.tournament.key,
        //           player_key: matchData.players[player_keys[i]].player.key,
        //           association_key: matchData.association.code,
        //         })
        //       }
        //     }
        //   }
        // })
      }
      return res.status(200).send({
        status: "success",
        message: "Team Players ",
        data: {
          PlayingXI,
          OnBench
        },
      });
    } catch (error) {
      console.log('catch error in teamPlayers:', error);
      return res.status(200).send({
        status: "error",
        message: error.message || "Error while getting teamPlayers!",
      });
    }
  };

  // join contest
  module.joinContest = async (req, res) => {
    const user = await model.user.findById(req.userId);
    const { contest_id, match_id, user_teams } = req.body;
    if (!user_teams) user_teams = [];
    try {
      const [contestParts, contestDetails] = await Promise.all([
        model.contestParticipants.findOne({
          contest_id: contest_id,
          user_id: user._id,
          match_id: match_id,
        }),
        model.contest.findById(contest_id),
      ]);
      // let leanbackData = await model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': match_id });
      let completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
      completeMatchDetail = completeMatchDetail?.data || {};
      const scoreCard = completeMatchDetail?.scoreCard || [];
      if (scoreCard.length > 0) {
        return res.status(400).send({
          status: "error",
          message: "The match is started so you can not update your team in this match.",
        });
      }

      if (contestParts) {
        return res.status(400).send({
          status: "error",
          message: "User already joined contest!",
        });
      } else {
        // join contest
        if (contestDetails.entry_fees > user.wallet) {
          return res.status(400).send({
            status: "error",
            message: "Insufficent fund!",
          });
        } else {
          let contest_name = contestDetails.contest_size > 2 ? contestDetails.contest_name : contestDetails.contest_category;
          const updateWallet = await model.user.findByIdAndUpdate(user._id, {
            $inc: { wallet: -contestDetails.entry_fees },
          });
          model.contestParticipants
            .create({
              contest_id,
              match_id,
              user_id: user._id,
              user_teams,
            })
            .then(async (resp) => {
              model.notification.create({
                title: "Contest Join",
                message: `You successfully joined ${contest_name}`,
                extraData: {
                  redirect: "My Contest"
                }
              })
              return res.status(200).send({
                status: "success",
                message: "Contest joined successfully!",
                data: {
                  contestDetails,
                },
              });
            });
        }
      }
    } catch (error) {
      return res.status(400).send({
        status: "error",
        message: error.message || "Error while joining contest!",
      });
    }
  };

  // join contest/ add user team
  module.addUserTeam = async (req, res) => {
    try {
      // console.log("addUserTeam req.body:-*-*-*-*-*-*-*-", req.body);
      console.log("addUserTeam req.body:-*-*-*-*-*-*-*-", req.body.match_id);
      let user = await model.user.findOne({ _id: toObjId(req.userId) });
      let { contest_id, match_id, player_list, team1, team2 } = req.body;
      player_list = player_list || [];
      // console.log("user*****", user);
      const [contestParts, contestDetails, all_participants] =
        await Promise.all([
          model.contestParticipants.find({
            contest_id: contest_id,
            user_id: user._id,
            match_id: match_id,
          }),
          model.contest.findById(contest_id),
          model.contestParticipants
            .find({
              contest_id: contest_id,
            })
            .lean(),
        ]);
      // all participants of contest
      let total_teams =
        all_participants?.length > 0 ? all_participants?.length : 0;
      /* all_participants.forEach((part) => {
        total_teams += part?.user_teams?.length
      }) */

      if (total_teams >= contestDetails.contest_size && contestDetails.participate_type == 'limit') {
        return res.status(400).send({
          status: "error",
          message: "All spots are used for this contest!",
        });
      }
      let teamCount = 1;
      if (contestDetails.entry_fees > user.wallet) {
        return res.status(400).send({
          status: "error",
          message: "Insufficent fund!",
        });
      } else {
        let team_name = `${user.username}: Team 1`;
        if (contestParts.length > 0) {
          team_name = `${user.username}: Team ${contestParts.length + 1}`;
        }
        // add team to user teams array
        if (contestParts.length >= contestDetails.teams_per_user) {
          return res.status(400).send({
            status: "error",
            message: `Maximum numbers of team creation exceed for this contest!`,
          });
        }
        let contest_name = contestDetails.contest_size > 2 ? contestDetails.contest_name : contestDetails.contest_category;
        let cPlayer;
        let vcPlayer;
        let playerIds = []
        //Add points multiplier for each player
        player_list.forEach(data => {
          if (data.isCaptain) {
            data.multiplier = 2;
            data.points = data.points * 2;
            cPlayer = data.player_id
            playerIds.push(data.player_id)
          } else if (data.isViceCaptain) {
            data.multiplier = 1.5;
            data.points = data.points * 1.5;
            vcPlayer = data.player_id
            playerIds.push(data.player_id)
          } else {
            data.multiplier = 1;
            playerIds.push(data.player_id)
          }
        })
        let completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
        completeMatchDetail = completeMatchDetail?.data || {};
        const scoreCard = completeMatchDetail?.scoreCard || [];
        if (scoreCard.length > 0) {
          return res.status(400).send({
            status: "error",
            message: "The match is started so you can not participate in this match.",
          });
        }

        // Deduct wallet atomically (guards against insufficient balance)
        const updatedUser = await model.user.findOneAndUpdate(
          { _id: user._id, wallet: { $gte: contestDetails.entry_fees } },
          { $inc: { wallet: -contestDetails.entry_fees } },
          { new: true }
        );
        if (!updatedUser) {
          return res.status(402).send({ status: "error", message: "Insufficient balance" });
        }

        let UserTeams;
        try {
          UserTeams = await model.contestParticipants.create({
            contest_id,
            match_id,
            user_id: user._id,
            player_list: player_list,
            team_name: team_name,
            team1: team1,
            team2: team2,
            auto_prize_breakdowns: contestDetails.auto_prize_breakdowns
          });
        } catch (err) {
          // Compensate: re-credit the wallet since team creation failed
          await model.user.updateOne(
            { _id: user._id },
            { $inc: { wallet: contestDetails.entry_fees } }
          );
          return res.status(400).send({
            status: "error",
            message: "Something went wrong",
          });
        }
        if (UserTeams) {
          let contestUpdate = await model.contest.findOneAndUpdate(
            { _id: toObjId(contest_id) },
            { $inc: { joinCount: 1, current_pool: contestDetails.entry_fees } },
            { new: true }
          );
          console.log('joinCount', contestDetails?.joinCount, contestUpdate?.joinCount);

          if (contestUpdate?.participate_type == 'no_limit' && contestUpdate?.joinCount > contestDetails?.contest_size) {
            console.log('If count get');
            await module.updatePrizPool(contest_id);
          }
          if (contestUpdate?.participate_type == 'limit' && contestUpdate?.joinCount >= contestDetails?.contest_size) {
            controllers.contestCreation();
          }
          console.log('cPlayer vcPlayer match_id', cPlayer, vcPlayer, match_id);
          if (cPlayer && vcPlayer && playerIds.length > 0) {
            playerCountUpdate(cPlayer, vcPlayer, playerIds, match_id, true);
          }

          model.notification.create({
            title: "Contest Join",
            message: `You successfully joined "${contest_name}"`,
            receiver: {
              role: "user",
              id: user._id
            },
            extraData: {
              redirect: "My Contest"
            }
          })

          model.transaction.create({
            user_id: user._id,
            amount: contestDetails.entry_fees,
            action: "Debit",
            // transaction_id: Math.floor(1000 + Math.random() * 9000),
            transaction_id: await helper.generateTransactionID(),
            status: "Successful",
            contest_id: contestDetails._id,
            message: `You successfully joined "${contest_name}"`
          })

          return res.status(200).send({
            status: "success",
            message: "Team Submitted\nGood Luck!",
            data: {
              contestDetails,
            },
          });
        } else {
          return res.status(400).send({
            status: "error",
            message: "Something went wrong",
          });
        }
      }
    } catch (error) {
      console.log("catch error in addUserTeam:", error);
      return res.status(400).send({
        status: "error",
        message: error.message || "Error while joining contest!",
      });
    }
  };

  async function playerCountUpdate(cPlayer, vcPlayer, playerIds, match_id, isNew) {
    try {
      let playerData = await model.playerSelectCount.findOne({ matchId: match_id });
      if (playerData) {
        let a = isNew ? 1 : -1;
        let update = {}
        update[`players.${cPlayer}.captainCount`] = a;
        update[`players.${vcPlayer}.viceCaptainCount`] = a;
        for (id of playerIds) {
          update[`players.${id}.selectionCount`] = a
        }
        // console.log('playerCountUpdate update:-',update);
        await model.playerSelectCount.updateOne({ matchId: match_id }, { $inc: update });
      }
      return { status: 'success' }
    } catch (error) {
      console.log('Catch error in playerCountUpdate:', error);
      return { status: 'error' }
    }
  };

  module.updatePrizPool = async (contest_id) => {
    try {
      console.log("updatePrizPool api call:", contest_id);
      let contestDetails = await model.contest.findById(contest_id);
      if (contestDetails) {
        let auto_prize_breakdowns = contestDetails?.auto_prize_breakdowns;
        let usersPercentage = 100 - +contestDetails?.admin_profit;
        let estimatedPricePool = contestDetails?.current_pool * usersPercentage / 100;
        for (let i = 0; i < auto_prize_breakdowns.length; i++) {
          if (i == 0) {
            let firstPrize = estimatedPricePool * auto_prize_breakdowns[i].percent / 100;
            auto_prize_breakdowns[i].price = firstPrize
          } else if (i == 1) {
            let secondPrize = estimatedPricePool * auto_prize_breakdowns[i].percent / 100;
            auto_prize_breakdowns[i].price = secondPrize
          } else if (i == 2) {
            let thirdPrize = estimatedPricePool * auto_prize_breakdowns[i].percent / 100;
            auto_prize_breakdowns[i].price = thirdPrize
          } else if (i == 3) {
            let otherPrize = estimatedPricePool * auto_prize_breakdowns[i].percent / 100;
            auto_prize_breakdowns[i].price = otherPrize
          }
        }
        await model.contest.findOneAndUpdate(
          { _id: toObjId(contest_id) },
          { $inc: { contest_size: 1 }, $set: { auto_prize_breakdowns: auto_prize_breakdowns, estimated_price_pool: estimatedPricePool } },
          { new: true }
        );
        await model.contestParticipants.updateMany({ contest_id: toObjId(contest_id) }, { auto_prize_breakdowns: auto_prize_breakdowns })
        return {
          status: "success",
          message: "Contest update successfully!",
          data: {},
        };
      } else {
        return {
          status: "error",
          message: "Contest not found",
          data: {},
        };
      }
    } catch (error) {
      console.log("catch error in editUserTeam:", error);
      return {
        status: "error",
        message: error.message || "Error while joining contest!",
      };
    }
  };

  module.editUserTeam = async (req, res) => {
    try {
      console.log("editUserTeam req.body:");
      let user = await model.user.findOne({ _id: toObjId(req.userId) });
      let { contest_id, match_id, player_list, team_name } = req.body;
      // console.log('player_list:',JSON.stringify(player_list,null,2));

      let cPlayer;
      let vcPlayer;
      let playerIds = []
      //Add points multiplier for each player
      player_list.forEach(data => {
        if (data.isCaptain) {
          data.multiplier = 2;
          data.points = data.points * 2;
          cPlayer = data.player_id
          playerIds.push(data.player_id)
        } else if (data.isViceCaptain) {
          data.multiplier = 1.5;
          data.points = data.points * 1.5;
          vcPlayer = data.player_id
          playerIds.push(data.player_id)
        } else {
          data.multiplier = 1;
          playerIds.push(data.player_id)
        }
      })
      let user_team = {};
      user_team.player_list = player_list || [];
      // console.log("user", user);
      const [contestParts, contestDetails] = await Promise.all([
        model.contestParticipants.findOne({
          contest_id: contest_id,
          user_id: user._id,
          match_id: match_id,
          team_name: team_name,
        }),
        model.contest.findById(contest_id),
      ]);

      // let leanbackData = await model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': match_id });
      let completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
      completeMatchDetail = completeMatchDetail?.data || {};
      const scoreCard = completeMatchDetail?.scoreCard || [];
      if (scoreCard.length > 0) {
        return res.status(400).send({
          status: "error",
          message: "The match is started so you can not update your team in this match.",
        });
      }

      // all participants of contest
      if (contestParts) {
        const updateUserTeams =
          await model.contestParticipants.findOneAndUpdate(
            { contest_id: contest_id, user_id: user._id, team_name: team_name },
            { $set: { player_list: player_list } }
          );
        if (updateUserTeams) {
          if (cPlayer && vcPlayer && playerIds.length > 0) {
            await playerCountUpdate(cPlayer, vcPlayer, playerIds, match_id, true);
          }
          playerIds = []
          //Add points multiplier for each player
          contestParts?.player_list.forEach(data => {
            if (data.isCaptain) {
              cPlayer = data.player_id
              playerIds.push(data.player_id)
            } else if (data.isViceCaptain) {
              vcPlayer = data.player_id
              playerIds.push(data.player_id)
            } else {
              playerIds.push(data.player_id)
            }
          })
          if (cPlayer && vcPlayer && playerIds.length > 0) {
            await playerCountUpdate(cPlayer, vcPlayer, playerIds, match_id, false);
          }
        }
        const aggregationPointsAndRankPipeline = [
          {
            '$match': {
              'match_id': match_id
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
        model.contestParticipants.bulkWrite(bulkWritePointUpdateOperations).then(result => {
        }).catch(err => {
          console.error("Error while updating ranks and total points of teams in current live match in bulkWrite", err);
        })
        // update user wallet
        return res.status(200).send({
          status: "success",
          message: "Team update successfully!",
          data: {
            contestDetails,
          },
        });
      }
      return res.status(400).send({
        status: "error",
        message: "Contest not found",
        data: {},
      });
    } catch (error) {
      console.log("catch error in editUserTeam:", error);
      return res.status(400).send({
        status: "error",
        message: error.message || "Error while joining contest!",
      });
    }
  };
  //other users team
  module.otherUsersTeam = async (req, res) => {
    try {
      const { contestId } = req.params;
      const contestParticipantsData = await model.contestParticipants
        .find({ contest_id: contestId })
        .populate({
          path: "user_id",
          select: "username",
        })
        .select("team_name rank player_list")
        .exec();

      if (contestParticipantsData.length > 0) {
        const formattedData = contestParticipantsData.map((entry) => {
          const { _id, user_id, team_name, player_list, rank } = entry;
          const { username } = user_id;

          const formattedPlayerList = player_list.map((player) => {
            const {
              player_id,
              player_name,
              player_image,
              credits,
              contest_id,
              points,
              isCaptain,
              isViceCaptain,
            } = player;
            return {
              player_id,
              player_name,
              player_image,
              credits,
              contest_id,
              points,
              isCaptain,
              isViceCaptain,
            };
          });

          return {
            _id,
            username,
            team_name,
            player_list: formattedPlayerList,
            rank,
          };
        });

        // console.log(formattedData);
        return res.status(200).send({
          status: "success",
          message: "List Of Other Users Team",
          data: formattedData,
        });
      } else {
        return res.status(200).send({
          status: "success",
          message: "No data found",
          data: contestParticipantsData,
        });
      }
    } catch (err) {
      return res.status(400).send({
        status: "error",
        message: err.message,
      });
    }
  };
  module.completedContestDetails = async (req, res) => {
    try {
      const { userId } = req.params;

      // Get all contest IDs with user filter
      const contestParticipants = await model.contestParticipants
        .find({ user_id: userId })
        .lean()
        .select("contest_id");

      // Extract contest IDs from the contest participants
      const contestIds = contestParticipants.map(
        (participant) => participant.contest_id
      );

      // console.log("contestIds...", contestIds);

      // Get all data from contest with status finished
      let completedContest = await model.contest
        .find({
          _id: { $in: contestIds },
          contest_status: "Finished",
        })
        .lean()
        .sort({ createdAt: -1 });
      return res.status(200).send({
        status: "success",
        msg: "Completed contest Fetched successfully",
        data: completedContest,
      });
    } catch (err) {
      return res.status(400).send({
        status: "success",
        msg: err.message,
        data: [],
      });
    }
  };

  return module;
};