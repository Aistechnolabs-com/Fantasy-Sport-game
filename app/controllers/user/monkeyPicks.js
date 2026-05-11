const { encrypt, decrypt } = require("../../utils/functions.js");
const { toObjId } = require("../../../helper/helper.js");
const moment = require('moment');
const jwt = require("jsonwebtoken");
const jwtPrivateKey = process.env.jwtPrivateKey;
const mongoose = require('mongoose');
let rankAndPointsUpdateTimer;
module.exports = (io, services, model) => {
  const module = {};

  module.monkeyPicksHome = async (req, res) => {
    try {
      console.log("monkeyPicksHome called");

      /* ------------------ Auth User ------------------ */
      let loggedInUserId = null;
      const authToken = req.headers.authorization?.split(" ")?.[1];

      if (authToken) {
        try {
          const decoded = jwt.verify(authToken, jwtPrivateKey);
          loggedInUserId = decoded?.userId || null;
        } catch (_) {
          loggedInUserId = null;
        }
      }

      /* ------------------ Fetch User ------------------ */
      const user = loggedInUserId
        ? await model.user
          .findOne({ _id: toObjId(loggedInUserId) })
          .select("_id")
          .lean()
        : null;
      const setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      /* ------------------ User Participations ------------------ */
      const userParticipatedContest = user
        ? await model.picksParticipant
          .find({ user_id: user._id, seriesId: setting.seriesId })
          .select("picks_id")
          .lean()
        : [];

      // Convert to map for fast lookup
      const participationMap = {};
      for (const entry of userParticipatedContest) {
        const key = entry.picks_id.toString();
        participationMap[key] = (participationMap[key] || 0) + 1;
      }

      /* ------------------ Match Query ------------------ */
      let matchQuery = {
        matchFormat: setting.matchFormat,
        type: "upcoming",
        "data.matchInfo.seriesName": setting.seriesName,
      };

      const match = await model.matchesList
        .findOne(matchQuery)
        .select({
          "data.matchInfo.seriesName": 1,
          "data.matchInfo.startDate": 1,
          matchId: 1,
        })
        .sort({ matchId: 1 })
        .lean();

      /* ------------------ Fetch Contests ------------------ */
      const picksContest = await model.monkeyPicks
        .find({ isDeleted: false, status: true })
        .sort({ monkey_jackpot_type: -1 })
        .lean();

      /* ------------------ Response Mapping ------------------ */
      const response = picksContest.map(contest => {
        const contestId = contest._id.toString();

        return {
          ...contest,
          title:
            setting?.matchFormat != "T20"
              ? match?.data?.matchInfo?.seriesName || ""
              : "T20 Tata IPL 2025",
          startDate: match?.data?.matchInfo?.startDate || "",
          isJackpot: contest.monkey_jackpot_type === "yes",
          myEntries: participationMap[contestId] || 0,
        };
      });

      return res.status(200).send({
        status: "success",
        message: "Monkey Picks home opened successfully",
        data: response,
      });
    } catch (error) {
      console.error("Failed to open Monkey Picks home", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to open Monkey Picks home",
        data: null,
      });
    }
  };

  module.EnterAnotherPicks = async (req, res) => {
    try {
      console.log("EnterAnotherPicks called", req.body);

      const { monkeyPicksId, type = "public" } = req.body;
      const userId = req.userId;

      if (!monkeyPicksId) {
        return res.status(200).send({
          status: "fail",
          message: "Monkey Picks id required",
          data: null,
        });
      }

      /* ------------------ Fetch User ------------------ */
      const user = await model.user
        .findOne({ _id: toObjId(userId) })
        .select("wallet")
        .lean();

      if (!user) {
        return res.status(200).send({
          status: "fail",
          message: "User not found",
          data: null,
        });
      }

      /* ------------------ Fetch Picks ------------------ */
      const PicksModel =
        type === "private" ? model.privatePicks : model.monkeyPicks;

      const monkeyPicks = await PicksModel
        .findOne({ _id: monkeyPicksId, isDeleted: false, status: true })
        .lean();

      if (!monkeyPicks) {
        return res.status(200).send({
          status: "fail",
          message: "Monkey Picks not found",
          data: null,
        });
      }

      /* ------------------ Match Availability Check ------------------ */
      const setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      let matchQuery = {
        matchFormat: setting.matchFormat,
        type: "upcoming",
        "data.matchInfo.seriesName": setting.seriesName,
      };

      const matchCount = await model.matchesList.countDocuments(matchQuery);

      if (!matchCount) {
        return res.status(200).send({
          status: "fail",
          message:
            "The match has finished, so you can’t participate in any contests.",
          data: null,
        });
      }

      /* ------------------ Wallet Check ------------------ */
      if (user.wallet < (monkeyPicks.entry_fees || 0)) {
        return res.status(200).send({
          status: "fail",
          message: "Insufficient balance",
          data: null,
        });
      }

      /* ------------------ Entry Limit Check ------------------ */
      if (monkeyPicks.per_user_entries_type === "yes") {
        const userEntries = await model.picksParticipant.countDocuments({
          picks_id: monkeyPicksId,
          user_id: userId,
          type,
        });

        if (userEntries >= monkeyPicks.teams_per_user) {
          return res.status(200).send({
            status: "fail",
            message:
              "Maximum number of team creations exceeded for this contest!",
            data: null,
          });
        }
      }

      /* ------------------ Success ------------------ */
      return res.status(200).send({
        status: "success",
        message: "User balance checked successfully!",
        data: {
          monkeyPicksId: monkeyPicks._id,
          type,
        },
      });
    } catch (error) {
      console.error("Error in EnterAnotherPicks:", error);
      return res.status(200).send({
        status: "fail",
        message: "EnterAnotherPicks failed to open",
        data: null,
      });
    }
  };

  // module.CreateMonkeyPicks = async (req, res) => {
  //   try {
  //     console.log("CreateMonkeyPicks called", req.body);
  //     let { monkeyPicksId, type = 'public' } = req.body;
  //     let loggedInUserId;
  //     const authToken = req.headers.authorization?.split(" ")?.[1];
  //     console.log("authToken", authToken);
  //     if (authToken) {
  //       const verifyToken = jwt.verify(authToken, jwtPrivateKey);
  //       console.log("verifyToken", verifyToken);
  //       if (verifyToken) {
  //         loggedInUserId = verifyToken.userId;
  //         console.log("loggedInUserId", loggedInUserId);
  //       }
  //     }
  //     let user;
  //     if(loggedInUserId){
  //       user = await model.user.findOne({ _id: toObjId(loggedInUserId) });
  //     }
  //     let isParticipant = false;
  //     let monkeyPicks;
  //     if(user){
  //       if(monkeyPicksId){
  //         if(type === 'private'){
  //           monkeyPicks = await model.privatePicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }else{
  //           monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }
  //         isParticipant = true;
  //       }else{
  //         isParticipant = false;
  //         type = type || 'public';
  //         let picksParticipantData = await model.picksParticipant.findOne({ user_id: user?._id, type: type });
  //         if(picksParticipantData){
  //           monkeyPicksId = picksParticipantData.picks_id;
  //           monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }else{
  //           monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
  //           monkeyPicksId = monkeyPicks ? monkeyPicks._id : '';
  //         }
  //       }
  //     }else{
  //       monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
  //       monkeyPicksId = monkeyPicks ? monkeyPicks._id : '';
  //     }
  //     // console.log('monkeyPicks==========',monkeyPicks);
  //     if (!monkeyPicks) {
  //       return res.status(200).send({
  //         status: "fail",
  //         message: "Monkey Picks not found",
  //         data: null
  //       })
  //     }

  //     if(user && monkeyPicks.per_user_entries_type === 'yes' && isParticipant) {
  //       let picksParticipantCount = await model.picksParticipant.countDocuments({ picks_id: monkeyPicksId, user_id: user?._id, type: type || 'public' });
  //       if(picksParticipantCount >= monkeyPicks?.teams_per_user) {
  //         return res.status(200).send({
  //           status: "fail",
  //           message: "Maximum numbers of team creation exceed for this contest!",
  //           data: null
  //         })
  //       }
  //     }

  //     // Fetch all upcoming and live matches in one query
  //     const Matches = await model.matchesList.find({ matchFormat:'T20',"data.matchInfo.seriesName":"Indian Premier League 2025" }).lean();
  //     const allMatches = [];
  //     // Process matches
  //     for (const match of Matches) {
  //       match.data.matchInfo.matchType = match.matchType;
  //       allMatches.push(match.data.matchInfo);
  //     }

  //     // Combine all matches
  //     const matchIds = allMatches.map(match => match.matchId);

  //     // Fetch match players and match info in parallel
  //     const matchInfos = await model.matchInfo.find({ matchId: { $in: matchIds } }).lean();
  //     const iplMatchesList = await model.iplMatchesList.findOne({ seriesId: Matches[0]?.data?.matchInfo?.seriesId });
  //     let isIPLMatchesUpdate = false; // to check if the ipl matches list data is updated
  //     let allIPLMatchesList = [];
  //     if((iplMatchesList && allMatches && allMatches.length > (iplMatchesList.picks_list?.length || 0)) || !iplMatchesList){
  //       isIPLMatchesUpdate = true;
  //       if(iplMatchesList){
  //         allIPLMatchesList = JSON.parse(JSON.stringify(iplMatchesList.picks_list));
  //       }
  //     }

  //     // Create maps for quick lookup
  //     const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));
  //     let userPicksList = await model.userPicks.findOne({ user_id: user?._id });
  //     let userPicksListMap = new Map(userPicksList?.picks_list?.map(pp => [pp.matchId, pp]));
  //     let picks_array = [];
  //     const currentTime = moment().valueOf();
  //     for (const [index, match] of allMatches.entries()) {
  //       const matchId = match.matchId;
  //       const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
  //       delete match.matchScore;
  //       let tossResults = '';
  //       const startDate = moment(Number(match?.startDate)).valueOf();
  //       const endDate = moment(Number(match?.endDate)).valueOf();
  //       if (['rain','delay'].includes(matchInfoData?.state)) {
  //         tossResults = matchInfoData?.status;
  //       } else if (matchInfoData?.tossResults && Object.keys(matchInfoData.tossResults).length === 3 && matchInfoData.tossResults.decision) {
  //         const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
  //         tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
  //       }
  //       match.tossResult = tossResults;
  //       match.disable = currentTime > startDate ? true : false;
  //       match.team1.selected = !!userPicksListMap.get(matchId)?.team1?.selected;
  //       match.team2.selected = !!userPicksListMap.get(matchId)?.team2?.selected;
  //       const winnerTeamId = match.currBatTeamId; // or use actual winner if available

  //       match.team1.isWon  = currentTime > endDate ? match.team1.teamId === winnerTeamId : false;
  //       match.team1.isLost = currentTime > endDate ? match.team1.teamId !== winnerTeamId : false;

  //       match.team2.isWon  = currentTime > endDate ? match.team2.teamId === winnerTeamId : false;
  //       match.team2.isLost = currentTime > endDate ? match.team2.teamId !== winnerTeamId : false;

  //       match.team1.pct = iplMatchesList ? +parseFloat(iplMatchesList.picks_list.find(item => item.matchId == matchId)?.team1?.pct).toFixed(2) : 0;
  //       match.team2.pct = iplMatchesList ? +parseFloat(iplMatchesList.picks_list.find(item => item.matchId == matchId)?.team2?.pct).toFixed(2) : 0;

  //       if(isParticipant && !userPicksList){
  //         picks_array.push({
  //           matchId: matchId,
  //           team1: match.team1,
  //           team2: match.team2
  //         });
  //       }
  //       if(isIPLMatchesUpdate){
  //         const iplMatch = !iplMatchesList ? true : allIPLMatchesList.some(item => item.matchId != matchId);
  //         if(iplMatch){
  //           match.team1.count = 0;
  //           match.team2.count = 0;
  //           match.team1.pct = 0;
  //           match.team2.pct = 0;
  //           allIPLMatchesList.push({
  //             matchId: matchId,
  //             team1: match.team1,
  //             team2: match.team2
  //           });
  //         }
  //       }

  //     }
  //     if(isIPLMatchesUpdate && iplMatchesList){
  //       await model.iplMatchesList.updateOne({ _id: iplMatchesList._id }, { $set: { picks_list: allIPLMatchesList } });
  //     }else if(!iplMatchesList){
  //       await model.iplMatchesList.create({
  //         picks_list: allIPLMatchesList,
  //         seriesId: Matches[0]?.data?.matchInfo?.seriesId,
  //         seriesName: Matches[0]?.data?.matchInfo?.seriesName,
  //       });
  //     }
  //     if(isParticipant){
  //       if(user && user?.wallet < monkeyPicks?.entry_fees){
  //         return res.status(200).send({
  //           status: "fail",
  //           message: "Insufficient balance",
  //           data: null
  //         })
  //       }
  //       if(!userPicksList){
  //         await model.userPicks.create({
  //           user_id: user._id,
  //           picks_list: picks_array});
  //       }
  //       let picksParticipantCount = await model.picksParticipant.countDocuments({ picks_id: monkeyPicksId, user_id: user?._id, type: type || 'public' });
  //       await model.picksParticipant.create({
  //         picks_id: monkeyPicksId,
  //         user_id: user._id,
  //         type: type,
  //         name: `${user.username} Picks ${picksParticipantCount + 1}`,
  //         auto_prize_breakdowns: monkeyPicks.auto_prize_breakdowns
  //       });
  //       await model.user.updateOne({ _id: user._id }, { $inc: { wallet: -monkeyPicks.entry_fees } });
  //       let monkeyPicksUpdate;
  //       if(type === 'private'){
  //         monkeyPicksUpdate = await model.privatePicks.findOneAndUpdate(
  //           { _id: toObjId(monkeyPicksId) },
  //           { $inc: { joinCount: 1, current_pool: monkeyPicks.entry_fees } },
  //           { new: true }
  //         );
  //       }else{
  //         monkeyPicksUpdate = await model.monkeyPicks.findOneAndUpdate(
  //           { _id: toObjId(monkeyPicksId) },
  //           { $inc: { joinCount: 1, current_pool: monkeyPicks.entry_fees } },
  //           { new: true }
  //         );
  //       }

  //       if (monkeyPicksUpdate?.participate_type == 'no_limit' && monkeyPicksUpdate?.joinCount > monkeyPicks?.contest_size) {
  //         await module.updatePrizPool(monkeyPicksId, type === 'private' ? true : false);
  //       }
  //     }
  //     return res.status(200).send({
  //       status: "success",
  //       message: "Matches fetched successfully!",
  //       data: {
  //         monkeyPicksId: monkeyPicksId,
  //         type: type,
  //         isParticipant,
  //         matches: allMatches.length > 0 ? allMatches : [],
  //         wallet: isParticipant ? user?.wallet - monkeyPicks?.entry_fees : user ? user?.wallet : 0
  //       }
  //     });
  //   } catch (error) {
  //     console.log("error in CreateMonkeyPicks", error);
  //     return res.status(200).send({
  //       status: "fail",
  //       message: "Players CreateMonkeyPicks failed to Opened",
  //       data: null
  //     });
  //   }
  // }

  module.CreateMonkeyPicks = async (req, res) => {
    try {
      console.log("CreateMonkeyPicks called", req.body);

      let { monkeyPicksId = '', type = "public", userId = null } = req.body;
      if (!userId) {
        const authToken = req.headers.authorization?.split(" ")?.[1];
        userId = authToken ? jwt.verify(authToken, jwtPrivateKey)?.userId : null;
      }
      let isIPLMatch = true;
      // ✅ Fetch user early
      const user = userId ? await model.user.findById(userId).lean() : null;
      // console.log('user', user);
      // -----------------------------------
      // 🔹 STEP 1: Resolve monkey pick
      // -----------------------------------
      let isParticipant = false;
      let monkeyPicks;
      let picksModel = type === "private" ? model.privatePicks : model.monkeyPicks;
      if (user) {
        if (monkeyPicksId) {
          monkeyPicks = await picksModel.findOne({
            _id: monkeyPicksId,
            isDeleted: false,
            status: true,
          }).lean();
          isParticipant = true;
        } else {
          const picksParticipant = await model.picksParticipant.findOne({
            user_id: user._id,
            type,
          }).lean();

          monkeyPicksId = picksParticipant?.picks_id;

          monkeyPicks = await model.monkeyPicks.findOne(
            monkeyPicksId
              ? { _id: monkeyPicksId, isDeleted: false, status: true }
              : { isDeleted: false, status: true }
          ).lean();

        }
      } else {
        monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
        monkeyPicksId = monkeyPicks ? monkeyPicks._id : '';
      }

      if (!monkeyPicks) {
        return res.status(400).send({
          status: "fail",
          message: "Monkey Picks not found",
          data: null,
        });
      }

      // -----------------------------------
      // 🔹 STEP 2: Check entry limit
      // -----------------------------------
      // if (isParticipant && monkeyPicks.per_user_entries_type === "yes") {
      //   const entriesCount = await model.picksParticipant.countDocuments({
      //     picks_id: monkeyPicksId,
      //     user_id: user._id,
      //     type,
      //   });
      //   if (entriesCount >= monkeyPicks.teams_per_user) {
      //     return res.status(200).send({
      //       status: "fail",
      //       message: "Maximum number of team creations exceeded for this contest!",
      //       data: null,
      //     });
      //   }
      // }
      let setting = global.setting;
      if (!setting) return res.status(400).send({ status: "fail", message: "Settings not configured", data: null });
      let query = { matchFormat: setting.matchFormat, "data.matchInfo.seriesName": setting.seriesName }
      // -----------------------------------
      // 🔹 STEP 3: Fetch match-related data in parallel
      // -----------------------------------
      const [Matches, userPicksList] = await Promise.all([
        model.matchesList.find(query).lean(),
        user ? model.userPicks.findOne({ user_id: user._id, seriesId: setting.seriesId }).lean() : null,
      ]);
      let iplMatchesList = await model.iplMatchesList.findOne({
        seriesId: Matches?.[0]?.data?.matchInfo?.seriesId,
      }).lean()

      if (!Matches?.length) {
        return res.status(400).send({
          status: "fail",
          message: "No matches found",
          data: null,
        });
      }

      const allMatches = Matches.map((m) => ({
        ...m.data.matchInfo,
        matchType: m.matchType,
      }));
      const matchIds = allMatches.map((m) => m.matchId);
      console.log('matchIds', matchIds)
      // -----------------------------------
      // 🔹 STEP 4: Fetch all match info
      // -----------------------------------
      const matchInfos = await model.matchInfo
        .find({ matchId: { $in: matchIds } })
        .lean();

      const matchInfoMap = new Map(matchInfos.map((m) => [m.matchId, m]));
      const userPicksMap = new Map(
        userPicksList?.picks_list?.map((p) => [p.matchId, p]) || []
      );

      // -----------------------------------
      // 🔹 STEP 5: Prepare match data
      // -----------------------------------
      const now = Date.now();
      const allIPLMatchesList = iplMatchesList?.picks_list || [];
      const picks_array = [];

      const isIPLUpdate =
        !iplMatchesList ||
        (allMatches.length > (iplMatchesList.picks_list?.length || 0));
      for (const match of allMatches) {
        const info = matchInfoMap.get(match.matchId)?.data;
        const start = Number(match.startDate);
        const end = Number(match.endDate);
        const userPick = userPicksMap.get(match.matchId);
        const winnerId = match.currBatTeamId;
        // Simplified toss logic
        // match.tossResult =
        //   info?.state === "rain" || info?.state === "delay"
        //     ? info.status
        //     : info?.tossResults?.decision
        //       ? `${info.tossResults.tossWinnerName} opt to ${info.tossResults.decision === "Bowling" ? "bowl" : "bat"
        //       }`
        //       : "";
        match.tossResult =
          info?.state === "rain" || info?.state === "delay"
            ? info.status
            : info?.tossstatus;

        match.disable = now > start;
        match.team1.selected = !!userPick?.team1?.selected;
        match.team2.selected = !!userPick?.team2?.selected;

        const isEnded = now > end;
        match.team1.isWon = isEnded && match.team1.teamId === winnerId;
        match.team2.isWon = isEnded && match.team2.teamId === winnerId;
        match.team1.isLost = isEnded && !match.team1.isWon;
        match.team2.isLost = isEnded && !match.team2.isWon;

        // Handle percentage data safely
        const iplMatch = iplMatchesList?.picks_list?.find(
          (item) => item.matchId === match.matchId
        );
        match.team1.pct = +(iplMatch?.team1?.pct || 0).toFixed?.(2) || 0;
        match.team2.pct = +(iplMatch?.team2?.pct || 0).toFixed?.(2) || 0;

        if (isParticipant && !userPicksList) {
          picks_array.push({
            matchId: match.matchId,
            team1: match.team1,
            team2: match.team2,
          });
        }

        if (isIPLUpdate && !iplMatch) {
          match.team1.count = 0;
          match.team2.count = 0;
          allIPLMatchesList.push({
            matchId: match.matchId,
            team1: match.team1,
            team2: match.team2,
          });
        }
      }

      // -----------------------------------
      // 🔹 STEP 6: Update IPL match list if needed
      // -----------------------------------
      if (isIPLUpdate) {
        if (iplMatchesList) {
          await model.iplMatchesList.updateOne(
            { _id: iplMatchesList._id },
            { $set: { picks_list: allIPLMatchesList } }
          );
        } else {
          await model.iplMatchesList.create({
            picks_list: allIPLMatchesList,
            seriesId: Matches[0]?.data?.matchInfo?.seriesId,
            seriesName: Matches[0]?.data?.matchInfo?.seriesName,
          });
        }
      }
      // -----------------------------------
      // 🔹 STEP 7: Handle participant updates
      // -----------------------------------
      if (isParticipant) {
        const picksCount = await model.picksParticipant.countDocuments({
          picks_id: monkeyPicksId,
          user_id: user._id,
          type,
          seriesId: setting.seriesId,
        });

        // Deduct wallet atomically (acts as a guard against insufficient balance)
        const updatedUser = await model.user.findOneAndUpdate(
          { _id: user._id, wallet: { $gte: monkeyPicks.entry_fees } },
          { $inc: { wallet: -monkeyPicks.entry_fees } },
          { new: true }
        );
        if (!updatedUser) {
          return res.status(402).send({ status: "fail", message: "Insufficient balance" });
        }

        try {
          if (!userPicksList) {
            await model.userPicks.create({
              user_id: user._id,
              picks_list: picks_array,
              seriesId: setting.seriesId,
            });
          }

          await model.picksParticipant.create({
            picks_id: monkeyPicksId,
            user_id: user._id,
            type,
            name: `${user.username} Picks ${picksCount + 1}`,
            auto_prize_breakdowns: monkeyPicks.auto_prize_breakdowns,
            seriesId: setting.seriesId,
          });

          await picksModel.updateOne(
            { _id: monkeyPicksId },
            { $inc: { joinCount: 1, current_pool: monkeyPicks.entry_fees } }
          );
        } catch (err) {
          // Compensate: re-credit the wallet since subsequent steps failed
          await model.user.updateOne(
            { _id: user._id },
            { $inc: { wallet: monkeyPicks.entry_fees } }
          );
          throw err;
        }

        if (
          monkeyPicks.participate_type === "no_limit" &&
          monkeyPicks.joinCount > monkeyPicks.contest_size
        ) {
          await module.updatePrizPool(
            monkeyPicksId,
            type === "private" ? true : false
          );
        }
      }
      // -----------------------------------
      // ✅ STEP 8: Final response
      // -----------------------------------
      return res.status(200).send({
        status: "success",
        message: "Matches fetched successfully!",
        data: {
          monkeyPicksId,
          type,
          isParticipant,
          matches: allMatches,
          isIPLMatch,
          wallet: isParticipant
            ? user?.wallet - monkeyPicks.entry_fees
            : user?.wallet,
        },
      });
    } catch (error) {
      console.log("Error in CreateMonkeyPicks:", error);
      return res.status(400).send({
        status: "fail",
        message: "Players CreateMonkeyPicks failed to open",
        data: null,
      });
    }
  };

  // module.ParticipatePicksContest = async (req, res) => {
  //   try {
  //     console.log("PicksContestParticipate called", req.body);
  //     const {monkeyPicksId, matches, type = 'public', isParticipant = false } = req.body;
  //     console.log("monkeyPicksId, type, isParticipant", monkeyPicksId, type, isParticipant);
  //     let user = await model.user.findOne({ _id: toObjId(req.userId) });
  //     if(!user){
  //       return res.status(200).send({
  //         status: "fail",
  //         message: "User not found",
  //         data: null
  //       })
  //     }
  //     let matchDetails = await model.matchesList.findOne({ matchId: matches[0]?.matchId });
  //     if(!matchDetails){
  //       return res.status(200).send({
  //         status: "fail",
  //         message: "Match not found",
  //         data: null
  //       })
  //     }
  //     const currentTime = moment().valueOf();
  //     const startDate = moment(Number(matchDetails?.data?.matchInfo?.startDate)).valueOf();
  //     if(currentTime > startDate){
  //       await module.monkeyPicksBroadcast(monkeyPicksId, type, user);
  //       return res.status(200).send({
  //         status: "success",
  //         message: "Picks contest participated successfully",
  //         data: null
  //       })
  //     }
  //     // console.log("user", user);
  //     let monkeyPicks;
  //     if(type === 'private'){
  //       monkeyPicks = await model.privatePicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //     }else if(type === 'public'){
  //       monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //     }
  //     if (!monkeyPicks) {
  //       return res.status(200).send({
  //         status: "fail",
  //         message: "Monkey Picks not found",
  //         data: null
  //       })
  //     }
  //     // const picksParticipant = await model.userPicks.findOne({ user_id: user._id });
  //     let picksParticipant = await model.picksParticipant.findOne({ picks_id: monkeyPicksId, user_id: user?._id, type: type });
  //     if (!picksParticipant) {
  //       return res.status(200).send({
  //         status: "fail",
  //         message: "Please participate in any Picks contest",
  //         data: null
  //       })
  //     }else{
  //       let userPicks = await model.userPicks.findOne({ user_id: user._id });
  //       let old_picks_list = userPicks.picks_list;
  //       const index = old_picks_list.findIndex(item => item.matchId === matches[0].matchId);
  //       let isNew = false;
  //       if (index !== -1) {
  //         let team1 = old_picks_list[index].team1.selected;
  //         let team2 = old_picks_list[index].team2.selected;
  //         if(!team1 && !team2){
  //           isNew = true;
  //         }

  //         old_picks_list[index].team1.selected = matches[0].team1.selected;
  //         old_picks_list[index].team2.selected = matches[0].team2.selected;
  //         await model.userPicks.updateOne({ user_id: user._id }, { $set: { picks_list: old_picks_list} });

  //         let newTeam1 = matches[0].team1.selected;
  //         let newTeam2 = matches[0].team2.selected;
  //         let iplMatchesList = await model.iplMatchesList.findOne({ seriesName: 'Indian Premier League 2025' });
  //         let new_picks_list = iplMatchesList?.picks_list || [];
  //         const iplIndex = new_picks_list?.findIndex(item => item.matchId == matches[0].matchId);

  //         if(isNew){
  //           if(newTeam1){
  //             if(iplIndex !== -1){
  //               let count = new_picks_list[iplIndex].team1.count + 1;
  //               let totalCount = count + new_picks_list[iplIndex].team2.count;
  //               new_picks_list[iplIndex].team1.count = count;
  //               new_picks_list[iplIndex].team1.pct = (count * 100 / totalCount);
  //               new_picks_list[iplIndex].team2.pct = (new_picks_list[iplIndex].team2.count * 100 / totalCount);
  //             }
  //           }
  //           if(newTeam2){
  //             if(iplIndex !== -1){
  //               let count = new_picks_list[iplIndex].team2.count + 1;
  //               let totalCount = count + new_picks_list[iplIndex].team1.count;
  //               new_picks_list[iplIndex].team2.count = count;
  //               new_picks_list[iplIndex].team2.pct = (count * 100 / totalCount);
  //               new_picks_list[iplIndex].team1.pct = (new_picks_list[iplIndex].team1.count * 100 / totalCount);
  //             }
  //           }
  //           await model.iplMatchesList.updateOne({ _id: iplMatchesList._id }, { $set: { picks_list: new_picks_list} });
  //         }else{
  //           if(newTeam1){
  //             if(iplIndex !== -1){
  //               let count = new_picks_list[iplIndex].team1.count + 1;
  //               new_picks_list[iplIndex].team2.count -= 1;
  //               let totalCount = count + new_picks_list[iplIndex].team2.count;
  //               new_picks_list[iplIndex].team1.count = count;
  //               new_picks_list[iplIndex].team1.pct = (count * 100 / totalCount);
  //               new_picks_list[iplIndex].team2.pct = (new_picks_list[iplIndex].team2.count * 100 / totalCount);
  //             }
  //           }
  //           if(newTeam2){
  //             if(iplIndex !== -1){
  //               let count = new_picks_list[iplIndex].team2.count + 1;
  //               new_picks_list[iplIndex].team1.count -= 1;
  //               let totalCount = count + new_picks_list[iplIndex].team1.count;
  //               new_picks_list[iplIndex].team2.count = count;
  //               new_picks_list[iplIndex].team2.pct = (count * 100 / totalCount);
  //               new_picks_list[iplIndex].team1.pct = (new_picks_list[iplIndex].team1.count * 100 / totalCount);
  //             }
  //           }
  //           await model.iplMatchesList.updateOne({ _id: iplMatchesList._id }, { $set: { picks_list: new_picks_list} });
  //         }
  //       }
  //     }
  //     module.monkeyPicksBroadcast(monkeyPicksId, type, user);
  //     return res.status(200).send({
  //       status: "success",
  //       message: "Picks contest participated successfully",
  //       data: null
  //     })
  //   } catch (error) {
  //     console.log("error in PicksContestParticipate", error);
  //     return res.status(200).send({
  //       status: "fail",
  //       message: "Failed to participate in Picks contest",
  //       data: null
  //     })
  //   }
  // }

  module.ParticipatePicksContest = async (req, res) => {
    try {
      console.log("PicksContestParticipate called", req.body);

      const { monkeyPicksId, matches, type = "public" } = req.body;
      const match = matches?.[0];
      if (!match) {
        return res.status(200).send({
          status: "fail",
          message: "No match data provided",
          data: null,
        });
      }

      // ✅ Step 1: Get user (indexed query)
      const user = await model.user.findById(toObjId(req.userId));
      if (!user) {
        return res.status(200).send({
          status: "fail",
          message: "User not found",
          data: null,
        });
      }

      // ✅ Step 2: Get match details
      const matchDetails = await model.matchesList.findOne({ matchId: match.matchId });
      if (!matchDetails) {
        return res.status(200).send({
          status: "fail",
          message: "Match not found",
          data: null,
        });
      }

      // ✅ Step 3: Check time validity
      const currentTime = moment().valueOf();
      const startDate = moment(Number(matchDetails?.data?.matchInfo?.startDate)).valueOf();

      if (currentTime > startDate) {
        await module.monkeyPicksBroadcast(monkeyPicksId, type, user);
        return res.status(200).send({
          status: "success",
          message: "Picks contest participated successfully (after start)",
          data: null,
        });
      }
      if (!monkeyPicksId) {
        return res.status(200).send({
          status: "fail",
          message: "Please participate in any Picks contest first",
          data: null,
        });
      }
      // ✅ Step 4: Get participant & user picks
      let [picksParticipant, userPicks, iplMatchesList] = await Promise.all([
        model.picksParticipant.findOne({ picks_id: monkeyPicksId, user_id: user._id, type, seriesId: matchDetails?.data?.matchInfo?.seriesId }),
        model.userPicks.findOne({ user_id: user._id, seriesId: matchDetails?.data?.matchInfo?.seriesId }),
        model.iplMatchesList.findOne({ seriesId: matchDetails?.data?.matchInfo?.seriesId }),
      ]);

      if (!picksParticipant) {
        return res.status(200).send({
          status: "fail",
          message: "Please participate in any Picks contest first",
          data: null,
        });
      }

      // ✅ Step 5: Get monkey picks info
      const PicksModel = type === "private" ? model.privatePicks : model.monkeyPicks;
      const monkeyPicks = await PicksModel.findOne({
        _id: monkeyPicksId,
        isDeleted: false,
        status: true,
      });

      if (!monkeyPicks) {
        return res.status(200).send({
          status: "fail",
          message: "Monkey Picks not found",
          data: null,
        });
      }


      // ✅ Step 6: Use Map for O(1) lookups
      let userPicksMap = new Map(userPicks?.picks_list?.map(p => [p.matchId, p]));
      let iplPicksMap = new Map(iplMatchesList?.picks_list?.map(p => [p.matchId, p]));

      let userPick = userPicksMap.get(match.matchId);
      let iplPick = iplPicksMap.get(match.matchId);
      if (!iplPick) {
        return res.status(200).send({
          status: "fail",
          message: "Pick data not found for match",
          data: null,
        });
      }
      if (!userPick) {
        userPicks = await model.userPicks.findOneAndUpdate({ user_id: user._id, seriesId: matchDetails?.data?.matchInfo?.seriesId }, { $push: { picks_list: iplPick } }, { upsert: true, new: true });
        userPicksMap = new Map(userPicks?.picks_list?.map(p => [p.matchId, p]));
        userPick = userPicksMap.get(match.matchId);
      }
      let setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      // ✅ Step 7: Update user picks
      const wasNewPick = !userPick?.team1?.selected && !userPick?.team2?.selected;
      userPick.team1.selected = match.team1.selected;
      userPick.team2.selected = match.team2.selected;

      await model.userPicks.updateOne(
        { user_id: user._id, "picks_list.matchId": match.matchId, seriesId: setting.seriesId },
        {
          $set: {
            "picks_list.$.team1.selected": match.team1.selected,
            "picks_list.$.team2.selected": match.team2.selected,
          },
        }
      );

      // ✅ Step 8: Update IPL pick counts
      const updateIPLCounts = (teamKey1, teamKey2, isNew) => {
        const team1 = iplPick[teamKey1];
        const team2 = iplPick[teamKey2];

        if (match[teamKey1].selected) {
          team1.count += 1;
          if (!isNew) team2.count = Math.max(0, team2.count - 1);
        } else if (match[teamKey2].selected) {
          team2.count += 1;
          if (!isNew) team1.count = Math.max(0, team1.count - 1);
        }

        const total = team1.count + team2.count || 1;
        team1.pct = (team1.count * 100) / total;
        team2.pct = (team2.count * 100) / total;
      };

      updateIPLCounts("team1", "team2", wasNewPick);
      // ✅ Step 9: Persist IPL pick updates
      await model.iplMatchesList.updateOne(
        { _id: iplMatchesList._id, "picks_list.matchId": match.matchId },
        {
          $set: {
            "picks_list.$.team1": iplPick.team1,
            "picks_list.$.team2": iplPick.team2,
          },
        }
      );

      // ✅ Step 10: Broadcast update
      await module.monkeyPicksBroadcast(monkeyPicksId, type, user);

      return res.status(200).send({
        status: "success",
        message: "Picks contest participated successfully",
        data: null,
      });

    } catch (error) {
      console.error("Error in ParticipatePicksContest:", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to participate in Picks contest",
        data: null,
      });
    }
  };

  // module.monkeyPicksBroadcast = async (monkeyPicksId, type, user) => {
  //   try {
  //     console.log("monkeyPicksBroadcast called", monkeyPicksId, type, user);
  //     let isParticipant = false;
  //     let monkeyPicks;
  //     if(user){
  //       if(monkeyPicksId){
  //         if(type === 'private'){
  //           monkeyPicks = await model.privatePicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }else{
  //           monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }
  //         isParticipant = true;
  //       }else{
  //         type = type || 'public';
  //         let picksParticipantData = await model.picksParticipant.findOne({ user_id: user?._id, type: type });
  //         if(picksParticipantData){
  //           monkeyPicksId = picksParticipantData.picks_id;
  //           monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
  //         }else{
  //           monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
  //           monkeyPicksId = monkeyPicks ? monkeyPicks._id : '';
  //         }
  //       }
  //     }else{
  //       monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
  //       monkeyPicksId = monkeyPicks ? monkeyPicks._id : '';
  //     }
  //     // console.log('monkeyPicks==========',monkeyPicks);
  //     if (!monkeyPicks) {
  //       return;
  //     }
  //     const currentYear = moment().year();
  //     // Fetch all upcoming and live matches in one query
  //     const Matches = await model.matchesList.find({ matchFormat:'T20',"data.matchInfo.seriesName":`Indian Premier League ${currentYear}` }).lean();
  //     const allMatches = [];
  //     // Process matches
  //     for (const match of Matches) {
  //       match.data.matchInfo.matchType = match.matchType;
  //       allMatches.push(match.data.matchInfo);
  //     }

  //     // Combine all matches
  //     const matchIds = allMatches.map(match => match.matchId);

  //     // Fetch match players and match info in parallel
  //     const matchInfos = await model.matchInfo.find({ matchId: { $in: matchIds } }).lean();
  //     const iplMatchesList = await model.iplMatchesList.findOne({ seriesId: Matches[0]?.data?.matchInfo?.seriesId });

  //     // Create maps for quick lookup
  //     const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));
  //     let userPicksList = await model.userPicks.findOne({ user_id: user?._id });
  //     let userPicksListMap = new Map(userPicksList?.picks_list?.map(pp => [pp.matchId, pp]));
  //     let picks_array = [];
  //     const currentTime = moment().valueOf();
  //     for (const [index, match] of allMatches.entries()) {
  //       const matchId = match.matchId;
  //       const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
  //       delete match.matchScore;
  //       let tossResults = '';
  //       const startDate = moment(Number(match?.startDate)).valueOf();
  //       const endDate = moment(Number(match?.endDate)).valueOf();
  //       if (['rain','delay'].includes(matchInfoData?.state)) {
  //         tossResults = matchInfoData?.status;
  //       } else if (matchInfoData?.tossResults && Object.keys(matchInfoData.tossResults).length === 3 && matchInfoData.tossResults.decision) {
  //         const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
  //         tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
  //       }
  //       match.tossResult = tossResults;
  //       match.disable = currentTime > startDate ? true : false;
  //       match.team1.selected = !!userPicksListMap.get(matchId)?.team1?.selected;
  //       match.team2.selected = !!userPicksListMap.get(matchId)?.team2?.selected;
  //       const winnerTeamId = match.currBatTeamId; // or use actual winner if available

  //       match.team1.isWon  = currentTime > endDate ? match.team1.teamId === winnerTeamId : false;
  //       match.team1.isLost = currentTime > endDate ? match.team1.teamId !== winnerTeamId : false;

  //       match.team2.isWon  = currentTime > endDate ? match.team2.teamId === winnerTeamId : false;
  //       match.team2.isLost = currentTime > endDate ? match.team2.teamId !== winnerTeamId : false;

  //       match.team1.pct = iplMatchesList ? +parseFloat(iplMatchesList.picks_list.find(item => item.matchId == matchId)?.team1?.pct).toFixed(2) : 0;
  //       match.team2.pct = iplMatchesList ? +parseFloat(iplMatchesList.picks_list.find(item => item.matchId == matchId)?.team2?.pct).toFixed(2) : 0;

  //     }

  //     let broadcastData = {
  //       monkeyPicksId: monkeyPicksId,
  //       type: type,
  //       isParticipant,
  //       matches: allMatches.length > 0 ? allMatches : [],
  //       wallet: user ? user?.wallet : 0
  //     }
  //     let playerId = global.connectedPlayers[user?._id?.toString()];
  //     if(playerId){
  //       console.log("playerId found", playerId);
  //       io.to(playerId).emit('monkeyPicksBroadcast', broadcastData);
  //     }
  //     // else{
  //     //   console.log("playerId not found", playerId);
  //     //   io.emit('monkeyPicksBroadcast', broadcastData);
  //     // }
  //     return broadcastData;
  //   } catch (error) {
  //     console.log("Failed to broadcast Monkey Picks", error);
  //     return null;
  //   }
  // }

  module.monkeyPicksBroadcast = async (monkeyPicksId, type, user) => {
    try {
      console.log("monkeyPicksBroadcast called", monkeyPicksId, type);
      let isParticipant = false;
      let monkeyPicks;

      // ✅ Fetch monkey picks or private picks efficiently
      if (user) {
        if (monkeyPicksId) {
          const filter = { _id: monkeyPicksId, isDeleted: false, status: true };
          monkeyPicks = type === 'private'
            ? await model.privatePicks.findOne(filter)
            : await model.monkeyPicks.findOne(filter);
          isParticipant = true;
        } else {
          type = type || 'public';
          const participant = await model.picksParticipant.findOne({ user_id: user._id, type });
          if (participant) {
            monkeyPicksId = participant.picks_id;
            monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
          } else {
            monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
            monkeyPicksId = monkeyPicks?._id || '';
          }
        }
      } else {
        monkeyPicks = await model.monkeyPicks.findOne({ isDeleted: false, status: true });
        monkeyPicksId = monkeyPicks?._id || '';
      }

      if (!monkeyPicks) return;

      let setting = global.setting;
      if (!setting) return;
      let query = { matchFormat: setting.matchFormat, "data.matchInfo.seriesName": setting.seriesName }
      let iplMatchesListQuery = { seriesId: setting.seriesId }

      // ✅ Fetch matches and related data in parallel
      const [matches, iplMatchesList, userPicksList] = await Promise.all([
        model.matchesList.find(query).lean(),
        model.iplMatchesList.findOne(iplMatchesListQuery).lean(),
        user ? model.userPicks.findOne({ user_id: user._id }).lean() : null
      ]);

      if (!matches?.length) return;

      const allMatches = matches.map(m => ({
        ...m.data.matchInfo,
        matchType: m.matchType
      }));

      // ✅ Build maps for O(1) lookups
      const matchIds = allMatches.map(m => m.matchId);
      const matchInfos = await model.matchInfo.find({ matchId: { $in: matchIds } }).lean();
      const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));
      const userPicksListMap = new Map(userPicksList?.picks_list?.map(pp => [pp.matchId, pp]) || []);
      const iplPickMap = new Map(iplMatchesList?.picks_list?.map(p => [p.matchId, p]) || []);

      const currentTime = moment().valueOf();

      // ✅ Single O(N) loop — no nested .find()
      for (const match of allMatches) {
        const matchId = match.matchId;
        // const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
        const matchInfoData = matchInfoMap.get(matchId)?.data;
        const userPick = userPicksListMap.get(matchId);
        const iplPick = iplPickMap.get(matchId);

        // Cleanup unwanted fields
        delete match.matchScore;

        // Toss / match info
        // let tossResults = '';
        const startDate = Number(match?.startDate);
        const endDate = Number(match?.endDate);

        // if (['rain', 'delay'].includes(matchInfoData?.state)) {
        //   tossResults = matchInfoData?.status;
        // } else if (matchInfoData?.tossResults?.decision) {
        //   const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
        //   tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
        // }
        let tossResults = ['rain', 'delay'].includes(matchInfoData?.state) ? matchInfoData?.status : matchInfoData?.tossstatus;

        match.tossResult = tossResults;
        match.disable = currentTime > startDate;
        match.team1.selected = !!userPick?.team1?.selected;
        match.team2.selected = !!userPick?.team2?.selected;

        const winnerTeamId = match.currBatTeamId;
        const isFinished = currentTime > endDate;

        match.team1.isWon = isFinished ? match.team1.teamId === winnerTeamId : false;
        match.team1.isLost = isFinished ? match.team1.teamId !== winnerTeamId : false;
        match.team2.isWon = isFinished ? match.team2.teamId === winnerTeamId : false;
        match.team2.isLost = isFinished ? match.team2.teamId !== winnerTeamId : false;

        match.team1.pct = iplPick ? +parseFloat(iplPick.team1?.pct || 0).toFixed(2) : 0;
        match.team2.pct = iplPick ? +parseFloat(iplPick.team2?.pct || 0).toFixed(2) : 0;
      }

      // ✅ Prepare broadcast data
      const broadcastData = {
        monkeyPicksId,
        type,
        isParticipant,
        matches: allMatches,
        wallet: user?.wallet || 0
      };

      // ✅ Emit socket event only if player is connected
      const playerId = global.connectedPlayers[user?._id?.toString()];
      if (playerId) {
        console.log("Broadcasting to:", playerId);
        io.to(playerId).emit('monkeyPicksBroadcast', broadcastData);
      }

      return broadcastData;
    } catch (error) {
      console.error("Failed to broadcast Monkey Picks", error);
      return null;
    }
  };

  // module.groupsList = async (req, res) => {
  //   try {
  //     console.log("groupsList called");
  //     let user = await model.user.findOne({ _id: toObjId(req.userId) });
  //     // console.log("user", user);
  //     let picksParticipant = await model.picksParticipant.find({ user_id: user._id, type: 'private' }).lean();
  //     if (!picksParticipant.length) {
  //       return res.status(200).send({
  //         status: "success",
  //         message: "Monkey Picks home opened successfully",
  //         data: []
  //       })
  //     }
  //     // console.log("picksParticipant", picksParticipant);
  //     // Get unique privateIds
  //     let privateIds = [...new Set(picksParticipant.map(item => item.picks_id?.toString()))];
  //     // console.log("privateIds", privateIds);
  //     let picksParticipants = await model.picksParticipant.find({ picks_id: { $in: privateIds }, type: 'private' }).lean();
  //     // console.log("picksParticipants", picksParticipants);
  //     let privatePicks = await model.privatePicks.find({ _id: { $in: privateIds }, isDeleted: false, status: true }).lean();
  //     // console.log("privatePicks", privatePicks);
  //     let monkeyPicksIds = [...new Set(privatePicks.map(item => item.monkeyPicks_id?.toString()))];
  //     // console.log("monkeyPicksIds", monkeyPicksIds);
  //     let monkeyPicks = await model.monkeyPicks.find({_id:{$in:monkeyPicksIds}}).lean();
  //     // console.log("monkeyPicks", monkeyPicks);

  //     // let userPicks = await model.userPicks.findOne({ user_id: user._id });
  //     let privateContest = [];
  //     for (const privatePick of privatePicks) {
  //       let monkeyPicksName = monkeyPicks.find(item => item._id.toString() === privatePick.monkeyPicks_id.toString())?.monkeyPicks_name;       
  //       let type = monkeyPicksName?.split(' ')
  //       .filter(Boolean)
  //       .map(word => word.charAt(0).toUpperCase())
  //       .join('');
  //       let obj = {};
  //       obj._id = privatePick._id;
  //       obj.title = privatePick.monkeyPicks_name;
  //       obj.GroupSize = picksParticipants.filter(item => item.picks_id.toString() === privatePick._id.toString()).length;
  //       obj.addAnotherGroup = picksParticipants.filter(item => item.picks_id.toString() === privatePick._id.toString() && item.user_id.toString() === user._id.toString()).length < privatePick?.teams_per_user ? true : false;
  //       obj.participate = [];
  //       let ParticipantList = picksParticipant.filter(item => item.picks_id.toString() === privatePick._id.toString());
  //       for(let i = 0; i < ParticipantList?.length; i++){
  //         let pct = 0;
  //         if(ParticipantList[i].wonCount > 0 && ParticipantList[i].lostCount > 0){
  //           pct = (ParticipantList[i].wonCount * 100 / (ParticipantList[i].wonCount + ParticipantList[i].lostCount));
  //         }
  //         obj.participate.push({
  //           name: ParticipantList[i].name,
  //           type: type,
  //           w: ParticipantList[i].wonCount,
  //           l: ParticipantList[i].lostCount,
  //           rank: ParticipantList[i].rank,
  //           pct: +parseFloat(pct).toFixed(2),
  //           pts: ParticipantList[i].points,
  //         });
  //       }
  //       privateContest.push(obj);
  //     }
  //     return res.status(200).send({
  //       status: "success",
  //       message: "Groups list opened successfully",
  //       data: privateContest
  //     })
  //   } catch (error) {
  //     console.log("error in groupsList", error);
  //     return res.status(200).send({
  //       status: "fail",
  //       message: "Failed to open groups list",
  //       data: null
  //     })
  //   }
  // }

  module.groupsList = async (req, res) => {
    try {
      console.log("groupsList called");

      const userId = toObjId(req.userId);
      const user = await model.user.findOne({ _id: userId });
      if (!user) {
        return res.status(404).send({
          status: "fail",
          message: "User not found",
          data: null,
        });
      }

      // 1️⃣ Get all user's private participants
      const userParticipants = await model.picksParticipant
        .find({ user_id: userId, type: "private" })
        .lean();

      if (!userParticipants.length) {
        return res.status(200).send({
          status: "success",
          message: "Monkey Picks home opened successfully",
          data: [],
        });
      }

      // 2️⃣ Unique private pick IDs
      const privateIds = [...new Set(userParticipants.map(p => p.picks_id?.toString()))];

      // 3️⃣ Bulk fetch related data in parallel for performance
      const [allParticipants, privatePicks] = await Promise.all([
        model.picksParticipant.find({ picks_id: { $in: privateIds }, type: "private" }).lean(),
        model.privatePicks.find({ _id: { $in: privateIds }, isDeleted: false, status: true }).lean(),
      ]);

      // 4️⃣ Get related Monkey Picks only once
      const monkeyPicksIds = [...new Set(privatePicks.map(p => p.monkeyPicks_id?.toString()))];
      const monkeyPicksMap = new Map(
        (await model.monkeyPicks.find({ _id: { $in: monkeyPicksIds } }).lean()).map(mp => [mp._id.toString(), mp])
      );

      // 5️⃣ Pre-group participants by picks_id for O(1) access later
      const participantsByPick = allParticipants.reduce((acc, p) => {
        const key = p.picks_id.toString();
        (acc[key] ||= []).push(p);
        return acc;
      }, {});

      // 6️⃣ Build response list efficiently
      const privateContest = privatePicks.map(privatePick => {
        const pickId = privatePick._id.toString();
        const participants = participantsByPick[pickId] || [];
        const userPicks = userParticipants.filter(p => p.picks_id.toString() === pickId);

        const monkeyPick = monkeyPicksMap.get(privatePick.monkeyPicks_id.toString());
        const monkeyPicksName = monkeyPick?.monkeyPicks_name || "";
        const type = monkeyPicksName
          .split(" ")
          .filter(Boolean)
          .map(word => word.charAt(0).toUpperCase())
          .join("");

        const participate = userPicks.map(p => {
          const total = p.wonCount + p.lostCount;
          const pct = total > 0 ? (p.wonCount * 100) / total : 0;
          return {
            name: p.name,
            type,
            w: p.wonCount,
            l: p.lostCount,
            rank: p.rank,
            pct: +pct.toFixed(2),
            pts: p.points,
          };
        });

        return {
          _id: privatePick._id,
          title: privatePick.monkeyPicks_name,
          GroupSize: participants.length,
          addAnotherGroup: userPicks.length < (privatePick?.teams_per_user || 0),
          participate,
        };
      });

      return res.status(200).send({
        status: "success",
        message: "Groups list opened successfully",
        data: privateContest,
      });
    } catch (error) {
      console.error("error in groupsList", error);
      return res.status(500).send({
        status: "fail",
        message: "Failed to open groups list",
        data: null,
      });
    }
  };

  module.groupsLeaderboard = async (req, res) => {
    try {
      console.log("groupsLeaderboard called", req.body, req.userId);

      const user = await model.user.findOne({ _id: toObjId(req.userId) });
      const { privatePicksId } = req.body;

      let ownRank = [];
      let groupRank = [];

      const privatePicks = await model.privatePicks.findOne({ _id: privatePicksId, isDeleted: false, status: true });
      if (!privatePicks) {
        return res.status(200).send({
          status: "fail",
          message: "Private Picks not found",
          data: null
        });
      }

      const monkeyPicks = await model.monkeyPicks.findOne({ _id: privatePicks.monkeyPicks_id });
      const type = monkeyPicks?.monkeyPicks_name
        ?.split(" ")
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase())
        .join("");

      // Fetch participants sorted by rank
      let picksParticipant = await model.picksParticipant
        .find({ picks_id: privatePicksId, type: "private" })
        .sort({ rank: 1 });

      if (!picksParticipant.length) {
        return res.status(200).send({
          status: "success",
          message: "Groups leaderboard opened successfully",
          data: {
            name: privatePicks?.monkeyPicks_name,
            description: "How well do you stack up against the best?",
            ownRank,
            groupRank
          }
        });
      }

      // 🔹 Separate rank 0 participants
      const zeroRank = picksParticipant.filter(p => p.rank === 0);
      const validRank = picksParticipant.filter(p => p.rank !== 0);
      // Merge: all valid ranks first, rank 0 at the end
      picksParticipant = [...validRank, ...zeroRank];

      for (const picks of picksParticipant) {
        let pct = 0;
        if (picks.wonCount > 0) {
          pct = (picks.wonCount * 100) / (picks.wonCount + picks.lostCount);
        }

        const data = {
          name: picks.name,
          type,
          w: picks.wonCount,
          l: picks.lostCount,
          rank: picks.rank,
          pct: +parseFloat(pct).toFixed(2),
          pts: picks.points,
          isWon: picks.rank === 1
        };

        if (picks.user_id.toString() === user._id.toString()) {
          ownRank.push(data);
        }

        groupRank.push(data);
      }

      return res.status(200).send({
        status: "success",
        message: "Groups leaderboard opened successfully",
        data: {
          name: privatePicks?.monkeyPicks_name,
          description: "How well do you stack up against the best?",
          ownRank,
          groupRank
        }
      });
    } catch (error) {
      console.log("error in groupsLeaderboard", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to open groups leaderboard",
        data: null
      });
    }
  };


  module.addAnotherEntry = async (req, res) => {
    try {
      console.log("addAnotherEntry called", req.body);
      let user = await model.user.findOne({ _id: toObjId(req.userId) });
      let { privatePicksId } = req.body;
      console.log("privatePicksId", privatePicksId);
      let privatePicks = await model.privatePicks.findOne({ _id: privatePicksId, isDeleted: false, status: true });
      if (!privatePicks) {
        return res.status(200).send({
          status: "fail",
          message: "Private Picks not found",
          data: null
        })
      }
      let picksParticipant = await model.picksParticipant.find({ picks_id: privatePicksId, type: 'private', user_id: user._id }).sort({ rank: 1 });
      if (!picksParticipant.length) {
        return res.status(200).send({
          status: "success",
          message: "Add another entry opened successfully",
          data: []
        })
      }
      if (picksParticipant.length >= privatePicks?.teams_per_user) {
        return res.status(200).send({
          status: "fail",
          message: "Maximum numbers of team creation exceed for this private group!",
          data: null
        })
      }
      let picksParticipantCount = await model.picksParticipant.countDocuments({ picks_id: privatePicksId, type: 'private' });

      let usersPicks = await model.userPicks.findOne({ user_id: user._id });
      let picksList = usersPicks?.picks_list || [];
      // let counts = picksList?.reduce(
      //   (acc, match) => {
      //     const { team1, team2 } = match;
      //     [team1, team2].forEach(team => {
      //       if (team.selected && team.isWon)   acc.isWon++;
      //       if (team.selected && team.isLost)  acc.isLost++;
      //     });
      //     return acc;
      //   },
      //   { isWon: 0, isLost: 0 }
      // );
      let alreadyAdded = [];
      let availableEntries = [];
      for (const picks of picksParticipant) {
        let pct = 0;
        if (picks.wonCount > 0) {
          pct = (picks.wonCount * 100 / (picks.wonCount + picks.lostCount));
        }
        let data = {
          name: picks.name,
          w: picks.wonCount,
          l: picks.lostCount,
          rank: picks.rank,
          pct: +parseFloat(pct).toFixed(2),
          pts: picks.points,
        };
        alreadyAdded.push(data)
      }
      // let availableLength = privatePicks?.teams_per_user - alreadyAdded.length;
      // let pct = 0;
      // if(picksParticipant[0].wonCount > 0 && picksParticipant[0].lostCount > 0){
      //   pct = (picksParticipant[0].wonCount * 100 / (picksParticipant[0].wonCount + picksParticipant[0].lostCount));
      // }
      availableEntries.push({
        name: `${user.username} Picks ${alreadyAdded.length + 1}`,
        w: 0,
        l: 0,
        rank: 0,
        pct: 0,
        pts: 0,
      });
      return res.status(200).send({
        status: "success",
        message: "Add another entry opened successfully",
        data: {
          id: privatePicksId,
          groupName: privatePicks?.monkeyPicks_name,
          groupSize: picksParticipantCount,
          entry: `You can add up to ${privatePicks?.teams_per_user} ${picksParticipant.length}/${privatePicks?.teams_per_user} added`,
          alreadyAdded: alreadyAdded,
          availableEntries: availableEntries
        }
      })
    } catch (error) {
      console.log("error in addAnotherEntry", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to open add another entry",
        data: null
      })
    }
  }

  module.publicLeaderboard = async (req, res) => {
    try {
      console.log("publicLeaderboard called", req.body);

      // 1️⃣ Get user or fallback
      let user = await model.user.findOne({ _id: toObjId(req.userId) });

      let ownRank = [];
      let publicRank = [];

      // 2️⃣ Get active public picks
      const publicPicks = await model.monkeyPicks.find({ isDeleted: false, status: true });
      if (!publicPicks.length) {
        return res.status(200).send({
          status: "success",
          message: "Public Picks not found",
          data: {
            name: "Leaderboard 2025",
            description: "How well do you stack up against the best?",
            ownRank,
            publicRank,
          },
        });
      }
      let setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      // 3️⃣ Fetch participants and sort by rank (rank 0 at end)
      const publicPicksIds = publicPicks.map(item => item._id);
      let picksParticipant = await model.picksParticipant
        .find({ picks_id: { $in: publicPicksIds }, seriesId: setting.seriesId, type: "public" })
        .sort({ rank: 1 });

      if (!picksParticipant.length) {
        return res.status(200).send({
          status: "success",
          message: "Public leaderboard opened successfully",
          data: {
            name: "Leaderboard 2025",
            description: "How well do you stack up against the best?",
            ownRank,
            publicRank,
          },
        });
      }

      // 4️⃣ Separate rank 0 and others
      const zeroRankList = picksParticipant.filter(p => p.rank === 0);
      const validRankList = picksParticipant.filter(p => p.rank !== 0);

      // Merge so rank 0 users appear at the end
      picksParticipant = [...validRankList, ...zeroRankList];

      // 5️⃣ Format leaderboard data
      for (const picks of picksParticipant) {
        const pickName = publicPicks.find(
          item => item._id.toString() === picks.picks_id.toString()
        )?.monkeyPicks_name || "";

        const type = pickName
          .split(" ")
          .filter(Boolean)
          .map(word => word.charAt(0).toUpperCase())
          .join("");

        const pct =
          picks.wonCount > 0
            ? parseFloat((picks.wonCount * 100) / (picks.wonCount + picks.lostCount)).toFixed(2)
            : 0;

        const data = {
          name: picks.name,
          type,
          w: picks.wonCount,
          l: picks.lostCount,
          rank: picks.rank,
          pct: +pct,
          pts: picks.points,
          isWon: picks.rank === 1,
        };

        if (user && picks.user_id.toString() === user._id.toString()) {
          ownRank.push(data);
        }

        publicRank.push(data);
      }

      // 6️⃣ Send response
      return res.status(200).send({
        status: "success",
        message: "Public leaderboard opened successfully",
        data: {
          name: "Leaderboard 2025",
          description: "How well do you stack up against the best?",
          ownRank,
          publicRank,
        },
      });
    } catch (error) {
      console.log("error in publicLeaderboard", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to open public leaderboard",
        data: null,
      });
    }
  };


  module.myContestList = async (req, res) => {
    try {
      console.log("myContestList called");
      let user = await model.user.findOne({ _id: toObjId(req.userId) });
      let setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      const picksParticipant = await model.picksParticipant.find({ user_id: user?._id, type: 'public', seriesId: setting.seriesId }).populate('picks_id');
      if (!picksParticipant.length) {
        return res.status(200).send({
          status: "fail",
          message: "No contest found",
          data: null
        })
      }
      // Create a Set to keep track of unique monkeyPicksIds
      const uniqueMonkeyPicksIds = new Set();
      // Filter picksParticipant to only get unique by monkeyPicksId
      const uniquePicksParticipant = [];
      for (const participant of picksParticipant) {
        const monkeyPicksId = participant.picks_id?._id?.toString?.() || participant.picks_id?.toString?.();
        if (!uniqueMonkeyPicksIds.has(monkeyPicksId)) {
          uniqueMonkeyPicksIds.add(monkeyPicksId);
          uniquePicksParticipant.push(participant);
        }
      }
      // Use uniquePicksParticipant for contest listing
      const myContestList = uniquePicksParticipant.map(contest => ({
        _id: contest._id,
        monkeyPicksId: contest.picks_id._id,
        monkeyPicks_name: contest.picks_id.monkeyPicks_name,
        name: contest.name
      }));
      return res.status(200).send({
        status: "success",
        message: "My contest list opened successfully",
        data: myContestList
      })
    }
    catch (error) {
      console.log("error in myContestList", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to open my contest list",
        data: null
      })
    }
  }

  module.createGroup = async (req, res) => {
    try {
      console.log("createGroup called", req.body);
      const { monkeyPicksId, group_name, entry_fees, teams_per_user, password } = req.body;
      // const authToken = req.headers.authorization?.split(' ')?.[1]
      // const verifyToken = jwt.verify(authToken, jwtPrivateKey)

      // const user = await model.user.findById(verifyToken.userId)
      let userData = await model.user.findOne({ _id: req?.userId });
      if (!userData) {
        return res.status(200).send({
          status: "fail",
          message: "User not found",
          data: null
        })
      }
      if (userData.wallet < entry_fees) {
        return res.status(200).send({
          status: "fail",
          message: "Insufficient balance",
          data: null
        })
      }
      // const currentYear = moment().year();
      const currentYear = 2025;
      let setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      let query = { matchFormat: setting.matchFormat, "data.matchInfo.seriesName": setting.seriesName, type: 'upcoming' }
      // let query = { matchFormat:'T20',"data.matchInfo.seriesName":`Nepal Premier League ${currentYear}`,type:'upcoming' }
      // if(setting.matchFormatForMonkeyPicks === 'ODI'){
      //   query = {matchFormat: "ODI",matchType: "International",type:'upcoming',"data.matchInfo.seriesName":`South Africa tour of India, ${currentYear}`}
      // }

      // ✅ Fetch matches and related data in parallel
      const [Matches, monkeyPicks, picksParticipant, privatePicks] = await Promise.all([
        model.matchesList.countDocuments(query),
        model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true }),
        model.picksParticipant.findOne({ picks_id: monkeyPicksId, user_id: req?.userId, seriesId: setting.seriesId }),
        model.privatePicks.findOne({ monkeyPicks_id: monkeyPicksId, monkeyPicks_name: group_name, user_id: req?.userId })
      ]);

      if (!Matches) {
        return res.status(200).send({
          status: "fail",
          message: "The match has finished, so you can’t create any private group.",
          data: null
        });
      }

      // const monkeyPicks = await model.monkeyPicks.findOne({ _id: monkeyPicksId, isDeleted: false, status: true });
      if (!monkeyPicks) {
        return res.status(200).send({
          status: "fail",
          message: "Monkey Picks not found",
          data: null
        })
      }
      // const picksParticipant = await model.picksParticipant.findOne({ picks_id: monkeyPicksId, user_id: user._id });
      if (!picksParticipant) {
        return res.status(200).send({
          status: "fail",
          message: "Please participate in this contest before creating a group",
          data: null
        })
      }
      // const privatePicks = await model.privatePicks.findOne({ monkeyPicks_id: monkeyPicksId, monkeyPicks_name: group_name, user_id: user._id });
      if (privatePicks) {
        return res.status(200).send({
          status: "fail",
          message: "Group with this name already exists",
          data: null
        })
      }
      let admin_profit = 20;
      let price = entry_fees * admin_profit / 100;
      price = entry_fees - price;
      let total_prize_pool = [{
        "range": {
          "from": 1,
          "to": 1
        },
        "price": price,
        "percent": 100
      }]
      let PrivateData = {
        monkeyPicks_id: monkeyPicksId,
        user_id: req?.userId,
        monkeyPicks_name: group_name,
        monkeyPicks_type: monkeyPicks.monkeyPicks_type,
        participate_type: 'no_limit',
        per_user_entries_type: monkeyPicks.per_user_entries_type,
        teams_per_user: teams_per_user,
        contest_size: 1,
        fee_type: monkeyPicks.fee_type,
        entry_fees: entry_fees,
        no_of_winners: 1,
        password: encrypt(password),
        joinCount: 1,
        current_pool: entry_fees,
        admin_profit: admin_profit,
        auto_prize_breakdowns: total_prize_pool,
        status: monkeyPicks.status,
        estimated_price_pool: price,
      }
      let privatePicksData = await model.privatePicks.create(PrivateData);
      await model.user.updateOne({ _id: req?.userId }, { $inc: { wallet: -entry_fees } });
      let picksParticipantData = {
        picks_id: privatePicksData._id,
        user_id: req?.userId,
        type: 'private',
        name: `${userData.username} Picks 1`,
        seriesId: picksParticipant?.seriesId,
      }
      await model.picksParticipant.create(picksParticipantData);
      return res.status(200).send({
        status: "success",
        message: "Private group created successfully",
        data: null
      })
    } catch (error) {
      console.log("error in createGroup", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to create private group",
        data: null
      })
    }
  }

  module.joinGroup = async (req, res) => {
    try {
      console.log("joinGroup called", req.body);
      const { privatePicksId } = req.body;

      let user = await model.user.findOne({ _id: toObjId(req.userId) });
      const privatePicks = await model.privatePicks.findOne({ _id: privatePicksId });
      if (!privatePicks) {
        return res.status(200).send({
          status: "fail",
          message: "Private Group not found",
          data: null
        })
      }
      const monkeyPicks = await model.monkeyPicks.findOne({ _id: privatePicks.monkeyPicks_id });
      if (!monkeyPicks) {
        return res.status(200).send({
          status: "fail",
          message: "public contest not found",
          data: null
        })
      } else if (monkeyPicks && (monkeyPicks.isDeleted || !monkeyPicks.status)) {
        return res.status(200).send({
          status: "fail",
          message: "Public contest is not active.",
          data: null
        })
      }
      if (user && privatePicks.per_user_entries_type === 'yes') {
        let setting = global.setting;
        if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
        let picksParticipantCount = await model.picksParticipant.countDocuments({ picks_id: privatePicksId, seriesId: setting.seriesId, user_id: user?._id, type: 'private' });
        if (picksParticipantCount >= privatePicks?.teams_per_user) {
          return res.status(200).send({
            status: "fail",
            message: "Maximum numbers of team creation exceed for this private group!",
            data: null
          })
        }
      }
      // Check if user has sufficient balance
      if (privatePicks.fee_type == 'yes' && privatePicks.entry_fees > user.wallet) {
        return res.status(200).send({
          status: "fail",
          message: "Insufficient balance",
          data: null
        })
      }
      // let PicksParticipant = await model.picksParticipant.find({ picks_id: privatePicksId, user_id: user._id, type: 'private' }).lean();
      // let PrivateData = {};
      // if (!PicksParticipant?.length) {
      //   PrivateData = {
      //     picks_id: privatePicksId,
      //     user_id: user._id,
      //     type: 'private',
      //     name: `${user.username} Picks 1`,
      //   }
      // }else{
      //   PrivateData = {
      //     picks_id: privatePicksId,
      //     user_id: user._id,
      //     type: 'private',
      //     name: `${user.username} Picks ${PicksParticipant?.length + 1}`,
      //   }
      // }
      // await model.picksParticipant.create(PrivateData);
      // await module.updatePrizPool(privatePicksId, true);
      // await model.user.updateOne({ _id: user._id }, { $inc: { wallet: -privatePicks.entry_fees } });
      return res.status(200).send({
        status: "success",
        message: "Joined private group successfully",
        data: {
          id: privatePicksId || '',
          type: 'private'
        }
      })
    } catch (error) {
      console.log("error in joinGroup", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to join private group",
        data: null
      })
    }
  }

  module.updateMatchesList = async (req, res) => {
    try {
      console.log("deleteGroup called");
      let setting = global.setting;
      if (!setting) return res.status(200).send({ status: "fail", message: "Settings not configured", data: null });
      let query = { matchFormat: setting.matchFormat, "data.matchInfo.seriesName": setting.seriesName }
      let matchesList = await model.matchesList.find(query).sort({ matchId: 1 });
      let currentTime = Date.now() + 5 * 60 * 1000;
      const minutes = 2 * 60 * 1000;
      const bulkOps = matchesList.map((match, index) => {
        const startDate = currentTime + index * minutes;
        const endDate = startDate + 2 * 60 * 1000;

        // match.data.matchInfo.startDate = index == 0 ? String(startStartDate) : String(startDate);
        match.data.matchInfo.startDate = String(startDate);
        match.data.matchInfo.endDate = String(endDate);

        return {
          updateOne: {
            filter: { matchId: match.matchId },
            update: { $set: { "data.matchInfo.startDate": String(startDate), "data.matchInfo.endDate": String(endDate), "data.matchInfo.state": "", type: "upcoming" } }
          }
        };
      });
      if (bulkOps.length > 0) {
        await model.matchesList.bulkWrite(bulkOps);
      }
      return res.status(200).send({
        status: "success",
        message: "Matches list updated successfully",
        data: []
      })
    }
    catch (error) {
      console.log("error in updateMatchesList", error);
      return res.status(200).send({
        status: "fail",
        message: "Failed to update matches list",
        data: null
      })
    }
  }

  module.updatePrizPool = async (picksId, isPrivate = false) => {
    try {
      console.log("updatePrizPool api call:", picksId);
      let monkeyPicks = null;
      if (isPrivate) {
        monkeyPicks = await model.privatePicks.findOne({ _id: picksId });
      } else {
        monkeyPicks = await model.monkeyPicks.findOne({ _id: picksId });
      }
      if (monkeyPicks) {
        let auto_prize_breakdowns = monkeyPicks?.auto_prize_breakdowns;
        let usersPercentage = 100 - +monkeyPicks?.admin_profit;
        let estimatedPricePool = monkeyPicks?.current_pool * usersPercentage / 100;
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
        if (isPrivate) {
          await model.privatePicks.findOneAndUpdate(
            { _id: toObjId(picksId) },
            { $inc: { contest_size: 1 }, $set: { auto_prize_breakdowns: auto_prize_breakdowns, estimated_price_pool: estimatedPricePool } },
            { new: true }
          );
        } else {
          await model.monkeyPicks.findOneAndUpdate(
            { _id: toObjId(picksId) },
            { $inc: { contest_size: 1 }, $set: { auto_prize_breakdowns: auto_prize_breakdowns, estimated_price_pool: estimatedPricePool } },
            { new: true }
          );
        }
        let setting = global.setting;
        if (!setting) return { status: "fail", message: "Settings not configured", data: null };
        await model.picksParticipant.updateMany({ picks_id: picksId, seriesId: setting.seriesId }, { auto_prize_breakdowns: auto_prize_breakdowns })
        return { status: "success", message: "Private group update successfully!", data: {} };
      } else { return { status: "error", message: "Private group not found", data: {} }; }
    } catch (error) {
      console.log("catch error in updatePrizPool:", error);
      return {
        status: "error",
        message: error.message || "Error while updating private group!",
      };
    }
  };

  return module;
}