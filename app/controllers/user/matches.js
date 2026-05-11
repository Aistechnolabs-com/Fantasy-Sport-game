var competition = 'ipl';
const MatchPlayers = require("../../models/MatchPlayers.js");
let moment = require('moment');
const { getFeaturedMatches, getSingleMatch, getPlayerInfo, getBettingPlayerStats, registerWebHook, getFantasyMatchCredits, getBowlingPlayerStats } = require("./../../utils/cricketAPI.js");

module.exports = (io, services, model) => {
  const module = {};

  // list contests
  // module.featuredMatches = async (req, res) => {
  //   try {
  //     const { match_status } = req.params; // completed, started, not_started
  //     console.log('featuredMatches match_status', match_status);

  //     // Fetch all upcoming and live matches in one query
  //     const featuredMatches = await model.matchesList.find({ type: { $in: ['upcoming', 'live'] } }).lean();

  //     const currentTime = moment().valueOf();
  //     const allUpcomingMatches = [];
  //     const allLiveMatches = [];

  //     // Process matches
  //     for (const match of featuredMatches) {
  //       const matchInfo = match?.data?.matchInfo;
  //       const matchFormat = matchInfo?.matchFormat;
  //       const startDate = moment(Number(matchInfo?.startDate)).subtract(1, 'minutes').valueOf();

  //       if (matchFormat !== 'HUN') {
  //         if (match.type === 'upcoming' && startDate > currentTime) {
  //           allUpcomingMatches.push(match.data);
  //         } else if (match.type === 'live' && matchInfo?.matchId) {
  //           const [leanbackData, contestCount] = await Promise.all([
  //             model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': matchInfo.matchId }),
  //             model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchInfo.matchId }),
  //           ]);

  //           if (startDate > currentTime || (['Delay', 'Rain'].includes(matchInfo.state) && leanbackData === 0 && contestCount > 0)) {
  //             allLiveMatches.push(match.data);
  //           }
  //         }
  //       }
  //     }

  //     // Combine all matches
  //     const allMatches = [...allLiveMatches, ...allUpcomingMatches];
  //     const matchIds = allMatches.map(match => match.matchInfo.matchId);

  //     // Fetch match players and match info in parallel
  //     const [matchPlayers, matchInfos] = await Promise.all([
  //       model.matchPlayers.find({ matchId: { $in: matchIds }, teams: { $exists: true } }).lean(),
  //       model.matchInfo.find({ matchId: { $in: matchIds } }).lean(),
  //     ]);

  //     // Create maps for quick lookup
  //     const matchPlayersMap = new Map(matchPlayers.map(mp => [mp.matchId, mp]));
  //     const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));

  //     // Add toss results and disable flag 
  //     for (const match of allMatches) {
  //       const matchId = match.matchInfo.matchId;
  //       const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
  //       delete match.matchInfo.venueInfo;
  //       let tossResults = '';
  //       // if (matchInfoData?.state === 'delay') {
  //       if (['rain','delay'].includes(matchInfoData?.state)) {
  //         tossResults = matchInfoData?.status;
  //       } else if (matchInfoData?.tossResults && Object.keys(matchInfoData.tossResults).length === 3 && matchInfoData.tossResults.decision) {
  //         const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
  //         tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
  //       }

  //       match.matchInfo.tossResult = tossResults;
  //       match.matchInfo.disable = !matchPlayersMap.has(matchId);
  //     }

  //     // Separate enabled and disabled matches 
  //     const enable = allMatches.filter(match => !match.matchInfo.disable);
  //     const disable = allMatches.filter(match => match.matchInfo.disable);

  //     const customOrder = [
  //       "Indian Premier League 2025",
  //       "Pakistan Super League, 2025"
  //     ];
  //     const groupMap = new Map();
  //     for (const match of enable) {
  //       // console.log('match:-', JSON.stringify(match, null, 2));
  //       const seriesName = match.matchInfo.seriesName;
  //       if (!groupMap.has(seriesName)) {
  //         groupMap.set(seriesName, []);
  //       }
  //       groupMap.get(seriesName).push(match);
  //     }
  //     console.log('groupMap:-', groupMap);
  //     // Step 2: Build the grouped list in custom order
  //     const groupedInOrder = [];

  //     // First: push custom ordered groups
  //     for (const series of customOrder) {
  //       if (groupMap.has(series)) {
  //         groupedInOrder.push({
  //           seriesName: series,
  //           matches: groupMap.get(series)
  //         });
  //         groupMap.delete(series);
  //       }
  //     }

  //     // Second: push the remaining groups (not in customOrder), sorted alphabetically
  //     const remainingGroups = Array.from(groupMap.entries())
  //     .map(([seriesName, matches]) => {
  //       matches.sort((a, b) => +a.matchInfo.startDate - +b.matchInfo.startDate); // sort inside the group
  //       return {
  //         seriesName,
  //         matches,
  //         earliestDate: +matches[0].matchInfo.startDate // for sorting groups
  //       };
  //     })
  //     .sort((a, b) => a.earliestDate - b.earliestDate)
  //     .map(({ earliestDate, ...rest }) => rest);
  //     const groupedInOrderMatches = groupedInOrder.flatMap(group => group.matches);
  //     const remainingGroupsMatches = remainingGroups.flatMap(group => group.matches);
  //     // Combine both parts
  //     const finalGrouped = [...groupedInOrderMatches, ...remainingGroupsMatches];
      
  //     // Sort matches by start date 
  //     // enable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);
  //     disable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);

  //     const sortedMatches = [...finalGrouped, ...disable];
  //     // console.log('sortedMatches:-', JSON.stringify(sortedMatches, null, 2));
  //     // Return response 
  //     return res.status(200).send({
  //       status: "success",
  //       message: "Matches fetched successfully!",
  //       data: {
  //         match_status,
  //         matches: sortedMatches.length > 0 ? sortedMatches : [],
  //       },
  //     });

  //   } catch (error) {
  //     console.log('Catch error in featuredMatches', error);
  //     res.status(error?.response?.data?.error?.http_status_code || 400).send({
  //       status: "error",
  //       message: "Something went wrong!",
  //     });
  //   }
  // };

  module.featuredMatches = async (req, res) => {
    try {
      const { match_status } = req.params; // completed, started, not_started
      console.log('featuredMatches match_status', match_status);

      // Fetch all upcoming and live matches in one query
      const featuredMatches = await model.matchesList.find({ type: { $in: ['upcoming', 'live'] } }).lean();

      const currentTime = moment().valueOf();
      const allUpcomingMatches = [];
      const allLiveMatches = [];

      // Process matches
      for (const match of featuredMatches) {
        const matchInfo = match?.data?.matchInfo;
        match.data.matchInfo.matchType = match.matchType;
        const matchFormat = matchInfo?.matchFormat;
        const startDate = moment(Number(matchInfo?.startDate)).subtract(1, 'minutes').valueOf();

        if (matchFormat !== 'HUN') {
          if (match.type === 'upcoming' && startDate > currentTime) {
            allUpcomingMatches.push(match.data);
          } else if (match.type === 'live' && matchInfo?.matchId) {
            const [leanbackData, contestCount] = await Promise.all([
              model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': matchInfo.matchId }),
              model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchInfo.matchId }),
            ]);

            if (startDate > currentTime || (['Delay', 'Rain'].includes(matchInfo.state) && leanbackData === 0 && contestCount > 0)) {
              allLiveMatches.push(match.data);
            }
          }
        }
      }

      // Combine all matches
      const allMatches = [...allLiveMatches, ...allUpcomingMatches];
      const matchIds = allMatches.map(match => match.matchInfo.matchId);

      // Fetch match players and match info in parallel
      const [matchPlayers, matchInfos] = await Promise.all([
        model.matchPlayers.find({ matchId: { $in: matchIds }, teams: { $exists: true } }).lean(),
        model.matchInfo.find({ matchId: { $in: matchIds } }).lean(),
      ]);

      // Create maps for quick lookup
      const matchPlayersMap = new Map(matchPlayers.map(mp => [mp.matchId, mp]));
      const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));

      // Add toss results and disable flag 
      for (const match of allMatches) {
        const matchId = match.matchInfo.matchId;
        const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
        delete match.matchInfo.venueInfo;
        let tossResults = '';
        if (['rain','delay'].includes(matchInfoData?.state)) {
          tossResults = matchInfoData?.status;
        } else if (matchInfoData?.tossResults && Object.keys(matchInfoData.tossResults).length === 3 && matchInfoData.tossResults.decision) {
          const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
          tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
        }

        match.matchInfo.tossResult = tossResults;
        match.matchInfo.disable = !matchPlayersMap.has(matchId);
      }

      // Separate enabled and disabled matches 
      const enable = allMatches.filter(match => !match.matchInfo.disable);
      const disable = allMatches.filter(match => match.matchInfo.disable);

      // Sort matches by start date 
      // enable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);
      disable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);
      // console.log('enable:', JSON.stringify(enable, null, 2));
      const customOrder = [
        ["Indian Premier League", "IPL"],
        ["Big Bash League", "BBL"],
        ["Pakistan Super League", "PSL"],
        ["Caribbean Premier League", "CPL"],
        ["SAT20"]
      ];
      // Create a map of keywords to order index
      const seriesPriorityMap = new Map();
      customOrder.forEach((names, index) => {
        names.forEach(name => {
          seriesPriorityMap.set(name.toLowerCase(), index);
        });
      });

      // Helper to get priority
      function getSeriesPriority(seriesName) {
        for (let [key, index] of seriesPriorityMap) {
          if (seriesName.toLowerCase().includes(key)) {
            return index;
          }
        }
        return Number.MAX_SAFE_INTEGER; // unknown series goes to the end
      }

      // Group by date
      const groupedByDate = enable.reduce((acc, match) => {
        const date = new Date(Number(match.matchInfo.startDate));
        const day = date.toISOString().split("T")[0]; // yyyy-mm-dd
        if (!acc[day]) acc[day] = [];
        acc[day].push(match);
        return acc;
      }, {});

      // Sort each group by series priority
      const finalGrouped = Object.keys(groupedByDate)
        .sort() // sort dates chronologically
        .flatMap(day => {
          return groupedByDate[day].sort((a, b) => {
            const p1 = getSeriesPriority(a.matchInfo.seriesName);
            const p2 = getSeriesPriority(b.matchInfo.seriesName);
            return p1 - p2;
          });
        });
      const sortedMatches = [...finalGrouped, ...disable];
      // Return response 
      return res.status(200).send({
        status: "success",
        message: "Matches fetched successfully!",
        data: {
          match_status,
          matches: sortedMatches.length > 0 ? sortedMatches : [],
        },
      });

    } catch (error) {
      console.log('Catch error in featuredMatches', error);
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!",
      });
    }
  };

  module.featuredMatchesBroadcast = async (match_status) => {
    try {
      console.log('featuredMatchesBroadcast match_status', match_status);

      // Fetch all featured and live matches in one query
      const featuredMatches = await model.matchesList.find({ type: { $in: [match_status, 'live'] } }).lean();

      const currentTime = moment().valueOf();
      const allUpcomingMatches = [];
      const allLiveMatches = [];

      // Process matches
      for (const match of featuredMatches) {
        const matchInfo = match?.data?.matchInfo;
        const matchFormat = matchInfo?.matchFormat;
        const startDate = moment(Number(matchInfo?.startDate)).subtract(1, 'minutes').valueOf();

        if (matchFormat !== 'HUN') {
          if (match.type === match_status && startDate > currentTime) {
            allUpcomingMatches.push(match.data);
          } else if (match.type === 'live' && matchInfo?.matchId) {
            const [leanbackData, contestCount] = await Promise.all([
              model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': matchInfo.matchId }),
              model.contest.countDocuments({ 'match_details.matchInfo.matchId': matchInfo.matchId }),
            ]);

            if (startDate > currentTime || (['Delay', 'Rain'].includes(matchInfo.state) && leanbackData === 0 && contestCount > 0)) {
              allLiveMatches.push(match.data);
            }
          }
        }
      }

      // Combine all matches
      const allMatches = [...allLiveMatches, ...allUpcomingMatches];
      const matchIds = allMatches.map(match => match.matchInfo.matchId);

      // Fetch match players and match info in parallel
      const [matchPlayers, matchInfos] = await Promise.all([
        model.matchPlayers.find({ matchId: { $in: matchIds }, teams: { $exists: true } }).lean(),
        model.matchInfo.find({ matchId: { $in: matchIds } }).lean(),
      ]);

      // Create maps for quick lookup
      const matchPlayersMap = new Map(matchPlayers.map(mp => [mp.matchId, mp]));
      const matchInfoMap = new Map(matchInfos.map(mi => [mi.matchId, mi]));

      // Add toss results and disable flag
      for (const match of allMatches) {
        const matchId = match.matchInfo.matchId;
        const matchInfoData = matchInfoMap.get(matchId)?.data?.matchInfo;
        delete match.matchInfo.venueInfo;
        let tossResults = '';
        if (['rain','delay'].includes(matchInfoData?.state)) {
          tossResults = matchInfoData?.status;
        } else if (matchInfoData?.tossResults && Object.keys(matchInfoData.tossResults).length === 3 && matchInfoData.tossResults.decision) {
          const decision = matchInfoData.tossResults.decision === 'Bowling' ? 'bowl' : 'bat';
          tossResults = `${matchInfoData.tossResults.tossWinnerName} opt to ${decision}`;
        }

        match.matchInfo.tossResult = tossResults;
        match.matchInfo.disable = !matchPlayersMap.has(matchId);
      }

      // Separate enabled and disabled matches
      const enable = allMatches.filter(match => !match.matchInfo.disable);
      const disable = allMatches.filter(match => match.matchInfo.disable);

      // Sort matches by start date
      // enable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);
      disable.sort((a, b) => a.matchInfo.startDate - b.matchInfo.startDate);

      const customOrder = [
        ["Indian Premier League", "IPL"],
        ["Big Bash League", "BBL"],
        ["Pakistan Super League", "PSL"],
        ["Caribbean Premier League", "CPL"],
        ["SAT20"]
      ];
      // Create a map of keywords to order index
      const seriesPriorityMap = new Map();
      customOrder.forEach((names, index) => {
        names.forEach(name => {
          seriesPriorityMap.set(name.toLowerCase(), index);
        });
      });

      // Helper to get priority
      function getSeriesPriority(seriesName) {
        for (let [key, index] of seriesPriorityMap) {
          if (seriesName.toLowerCase().includes(key)) {
            return index;
          }
        }
        return Number.MAX_SAFE_INTEGER; // unknown series goes to the end
      }

      // Group by date
      const groupedByDate = enable.reduce((acc, match) => {
        const date = new Date(Number(match.matchInfo.startDate));
        const day = date.toISOString().split("T")[0]; // yyyy-mm-dd
        if (!acc[day]) acc[day] = [];
        acc[day].push(match);
        return acc;
      }, {});

      // Sort each group by series priority
      const finalGrouped = Object.keys(groupedByDate)
        .sort() // sort dates chronologically
        .flatMap(day => {
          return groupedByDate[day].sort((a, b) => {
            const p1 = getSeriesPriority(a.matchInfo.seriesName);
            const p2 = getSeriesPriority(b.matchInfo.seriesName);
            return p1 - p2;
          });
        });
      const sortedMatches = [...finalGrouped, ...disable];

      // Emit featured matches
      const featuredMatchesData = {
        match_status,
        matches: sortedMatches.length > 0 ? sortedMatches : [],
      };
      io.emit('featuredMatches', featuredMatchesData);

    } catch (error) {
      console.log('Catch error in featuredMatchesBroadcast', error);
    }
  };

  module.getFantasyMatchCredits = async (req, res) => {
    try {
      const { match_id } = req.body;
      const matchDetail = await getFantasyMatchCredits(match_id);
      // console.log('matchDetail', matchDetail);
      if (matchDetail) {
        let matches = matchDetail;
        // console.log('matches', matches);
        return res.status(200).send({
          status: "success",
          message: "Matches credits fetched successfully!",
          data: matches
        })
      } else {
        return res.status(200).send({
          status: "success",
          message: "Matches credits fetched successfully!",
          data: {}
        })
      }
    } catch (error) {
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.playersStatistics = async (req, res) => {
    try {
      console.log('playersStatistics data:', req.params)
      let { playerId, matchId, teamId } = req.params;
      let playersInformation;
      let playersBettingStatistics;
      let playersBowlingStatistics;
      if ((matchId == undefined || matchId == 'undefined')) {
        let playerInfo = await model.playerInfo.findOne({ playerId: playerId }, null, { sort: { _id: -1 } });
        if (playerInfo) {
          if (playerInfo?.playerInfo) {
            playersInformation = playerInfo?.playerInfo
          } else {
            playersInformation = await getPlayerInfo(playerId);
            await model.playerInfo.updateOne({ playerId: playerId }, { $set: { playerInfo: playersInformation } });
          }
          if (playerInfo?.playerBatting) {
            playersBettingStatistics = playerInfo?.playerBatting
          } else {
            playersBettingStatistics = await getBettingPlayerStats(playerId);
            await model.playerInfo.updateOne({ playerId: playerId }, { $set: { playerBatting: playersBettingStatistics } });
          }
          if (playerInfo?.playerBowling) {
            playersBowlingStatistics = playerInfo?.playerBowling
          } else {
            playersBowlingStatistics = await getBowlingPlayerStats(playerId);
            await model.playerInfo.updateOne({ playerId: playerId }, { $set: { playerBowling: playersBowlingStatistics } });
          }
        } else {
          playersInformation = await getPlayerInfo(playerId);
          playersBettingStatistics = await getBettingPlayerStats(playerId);
          playersBowlingStatistics = await getBowlingPlayerStats(playerId);
          await model.playerInfo.create({ playerId: playerId, playerInfo: playersInformation, playerBatting: playersBettingStatistics, playerBowling: playersBowlingStatistics });
        }
      } else {
        let playerInfo = await model.playerInfo.findOne({ playerId: playerId, matchId: matchId }, null, { sort: { _id: -1 } });
        if (playerInfo) {
          if (playerInfo?.playerInfo) {
            playersInformation = playerInfo?.playerInfo
          } else {
            playersInformation = await getPlayerInfo(playerId);
            await model.playerInfo.updateOne({ playerId: playerId, matchId: matchId }, { $set: { playerInfo: playersInformation } });
          }
          if (playerInfo?.playerBatting) {
            playersBettingStatistics = playerInfo?.playerBatting
          } else {
            playersBettingStatistics = await getBettingPlayerStats(playerId);
            await model.playerInfo.updateOne({ playerId: playerId, matchId: matchId }, { $set: { playerBatting: playersBettingStatistics } });
          }
          if (playerInfo?.playerBowling) {
            playersBowlingStatistics = playerInfo?.playerBowling
          } else {
            playersBowlingStatistics = await getBowlingPlayerStats(playerId);
            await model.playerInfo.updateOne({ playerId: playerId, matchId: matchId }, { $set: { playerBowling: playersBowlingStatistics } });
          }
        } else {
          playersInformation = await getPlayerInfo(playerId);
          playersBettingStatistics = await getBettingPlayerStats(playerId);
          playersBowlingStatistics = await getBowlingPlayerStats(playerId);
          await model.playerInfo.create({ playerId: playerId, matchId: matchId, playerInfo: playersInformation, playerBatting: playersBettingStatistics, playerBowling: playersBowlingStatistics });
        }
      }

      console.log('data', playerId)
      // const playersInformation = await getPlayerInfo(playerId);
      // console.log("🚀 ~ module.playersStatistics= ~ playersInformation:", playersInformation)
      // const playersBettingStatistics = await getBettingPlayerStats(playerId);
      // console.log("🚀 ~ module.playersStatistics= ~ playersStatistics:", playersBettingStatistics)
      // const playersBowlingStatistics = await getBowlingPlayerStats(playerId);
      // console.log("🚀 ~ module.playersStatistics= ~ playersBowlingStatistics:", playersBowlingStatistics)

      function formatData(playersBettingStatistics, playersBowlingStatistics) {
        const matchTypes = playersBettingStatistics.headers.slice(1); // Extract match types from headers
        const formattedData = [];

        // Iterate over each match type
        matchTypes.forEach((matchType, index) => {
          const matchData = {
            matchType: matchType.toLowerCase(),
            bat: {},
            ball: {}
          };

          // Iterate over each data value
          playersBettingStatistics.values.forEach((item, i) => {
            if (item.values[0] === "Matches") {
              matchData.bat.Matches = item.values[index + 1];
            } else if (item.values[0] === "Innings") {
              matchData.bat.Innings = item.values[index + 1];
            } else if (item.values[0] === "Runs") {
              matchData.bat.Runs = item.values[index + 1];
            } else if (item.values[0] === "Balls") {
              matchData.bat.Balls = item.values[index + 1];
            } else if (item.values[0] === "Highest") {
              matchData.bat.Highest = item.values[index + 1];
            } else if (item.values[0] === "Average") {
              matchData.bat.Average = item.values[index + 1];
            } else if (item.values[0] === "SR") {
              matchData.bat.SR = item.values[index + 1];
            } else if (item.values[0] === "Not Out") {
              matchData.bat["Not Out"] = item.values[index + 1];
            } else if (item.values[0] === "Fours") {
              matchData.bat.Fours = item.values[index + 1];
            } else if (item.values[0] === "Sixes") {
              matchData.bat.Sixes = item.values[index + 1];
            } else if (item.values[0] === "Ducks") {
              matchData.bat.Ducks = item.values[index + 1];
            } else if (item.values[0] === "50s") {
              matchData.bat["50s"] = item.values[index + 1];
            } else if (item.values[0] === "100s") {
              matchData.bat["100s"] = item.values[index + 1];
            } else if (item.values[0] === "200s") {
              matchData.bat["200s"] = item.values[index + 1];
            }
          });

          playersBowlingStatistics.values.forEach((item, i) => {
            if (item.values[0] === "Matches") {
              matchData.ball.Matches = item.values[index + 1];
            } else if (item.values[0] === "Innings") {
              matchData.ball.Innings = item.values[index + 1];
            } else if (item.values[0] === "Runs") {
              matchData.ball.Runs = item.values[index + 1];
            } else if (item.values[0] === "Balls") {
              matchData.ball.Balls = item.values[index + 1];
            } else if (item.values[0] === "Maidens") {
              matchData.ball.Maidens = item.values[index + 1];
            } else if (item.values[0] === "Wickets") {
              matchData.ball.Wickets = item.values[index + 1];
            } else if (item.values[0] === "SR") {
              matchData.ball.SR = item.values[index + 1];
            } else if (item.values[0] === "Avg") {
              matchData.ball.Avg = item.values[index + 1];
            } else if (item.values[0] === "Eco") {
              matchData.ball.Eco = item.values[index + 1];
            } else if (item.values[0] === "BBI") {
              matchData.ball.BBI = item.values[index + 1];
            } else if (item.values[0] === "BBM") {
              matchData.ball.BBM = item.values[index + 1];
            } else if (item.values[0] === "4w") {
              matchData.ball["4w"] = item.values[index + 1];
            } else if (item.values[0] === "5w") {
              matchData.ball["5w"] = item.values[index + 1];
            } else if (item.values[0] === "10w") {
              matchData.ball["10w"] = item.values[index + 1];
            }
          });
          formattedData.push(matchData);
        });
        const mergedData = {};
        formattedData.forEach((item, index) => {
          mergedData[item.matchType] = {
            bat: item.bat,
            ball: item.ball
          };
        });
        return mergedData;
      }

      // Format the data
      const formattedData = formatData(playersBettingStatistics, playersBowlingStatistics);
      let playerCurrentMatchScore = [];
      let parameters = [undefined, 'undefined'];
      let playerOfMatch = '';
      if (!parameters.includes(matchId)) {
        let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
        let playersData;
        if (matchPlayers) {
          let players = matchPlayers.teams[teamId].players;
          Object.entries(players).forEach(([key, val]) => {
            if (val.id == playerId) {
              playersData = val
            }
          });
        }
        if (playersData) {
          let runsBonus = '0';
          if (playersData?.runs > 30 && playersData?.runs <= 50) {
            runsBonus = '30+';
          } else if (playersData?.runs > 50 && playersData?.runs <= 100) {
            runsBonus = '50+';
          } else if (playersData?.runs > 100) {
            runsBonus = '100+';
          }
          playerCurrentMatchScore = [
            { event: "Playing", points: playersData?.isPlaying == 1 ? 4 : 0, actual: playersData?.isPlaying == 1 ? 'Yes' : 'No' },
            { event: "Runs", points: playersData?.runsPoints || 0, actual: playersData?.runs || 0 },
            { event: "Fours", points: playersData?.foursPoints || 0, actual: playersData?.fours || 0 },
            { event: "Sixes", points: playersData?.sixesPoints || 0, actual: playersData?.sixes || 0 },
            { event: "S/R", points: playersData?.srPoints || 0, actual: playersData?.sr || 0 },
            { event: "Balls Faced", points: playersData?.ballsFacedPoint || 0, actual: playersData?.ballsFaced || 0 },
            { event: "30/50/100", points: playersData?.runsBonusPoints || 0, actual: runsBonus || 0 },
            { event: "Duck", points: playersData?.duckPoints || 0, actual: playersData?.duck || 0 },
            { event: "Overs Bowled", points: playersData?.oversBowledPoint || 0, actual: playersData?.oversBowled || 0 },
            { event: "Wickets", points: playersData?.wicketsPoints || 0, actual: playersData?.wickets || 0 },
            { event: "Wicket Bonus", points: playersData?.wicketBonusPoints || 0, actual: playersData?.wicketBonus || 0 },
            { event: "Maiden Over", points: playersData?.maidenOverPoints || 0, actual: playersData?.maidenOver || 0 },
            { event: "E/R", points: playersData?.erPoints || 0, actual: playersData?.er || 0 },
            { event: "Catch", points: playersData?.catchesPoints || 0, actual: playersData?.catchesCount || 0 },
            { event: "Catch Bonus", points: playersData?.catchBonusPoints || 0, actual: playersData?.catchBonus || 0 },
            { event: "Run Out/Stumping", points: playersData?.runOutStumpingPoints || 0, actual: playersData?.runOutStumping || 0 },
            { event: "Player of Match", points: playersData?.playerOfMatchPoints || 0, actual: playersData?.playerOfMatch || 0 },
            /* {event:"LBW",points:playersData?.lbwPoints || 0,actual:playersData?.lbw || 0}, */
          ];
          if (playersData?.playerOfMatch == 'Yes') {
            playerOfMatch = 'Player Of The Match';
          }
        }
      }
      // Print the formatted data
      // console.log(formattedData)
      if (playersInformation) {
        res.status(200).send({
          status: "success",
          message: "Player statistics fetched successfully!",
          data: { playersInformation, formattedData, playerCurrentMatchScore, playerOfMatch }
        })
      } else {
        res.status(400).send({
          status: "error",
          message: "Player statistics not Found",
          data: null
        })
      }
    } catch (error) {
      console.log('Catch error in playersStatistics', error);
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  // module.playersListByMatch = async (req, res) => {
  //   try {
  //     console.log('playersListByMatch req.body:', req.body);
  //     const { match_id, status } = req.body;
  //     // get players and match details
  //     let matchDetail = await model.matchInfo.findOne({ matchId: match_id })
  //     if (matchDetail) {
  //       matchDetail = matchDetail?.data.matchInfo;
  //     } else {
  //       matchDetail = await getSingleMatch(match_id);
  //     }
  //     const teamPlayerInfo = await model.matchPlayers.findOne({ matchId: match_id });

  //     let isTeam = (obj) => Object.keys(obj).length === 2;
  //     if (teamPlayerInfo && isTeam(teamPlayerInfo?.teams)) {
  //       matchDetail.team1.playerDetails = Object.values(teamPlayerInfo?.teams[matchDetail.team1.id]?.players);
  //       matchDetail.team2.playerDetails = Object.values(teamPlayerInfo?.teams[matchDetail.team2.id]?.players);
  //       // console.log("🚀 ~ module.playersListByMatch= ~ matchDetail:***", matchDetail)
  //       function sortPlayersByCreditPoints(players) {
  //         return players.sort((a, b) => b.credit_points - a.credit_points);
  //       }

  //       if (matchDetail) {
  //         delete matchDetail.livestreamEnabledGeo;
  //         delete matchDetail.revisedTarget;
  //         delete matchDetail.series;
  //         delete matchDetail.umpire1;
  //         delete matchDetail.umpire2;
  //         delete matchDetail.umpire3;
  //         delete matchDetail.result;
  //         delete matchDetail.venue;
  //         matchDetail.team1.playerDetails = matchDetail.team1.playerDetails.filter(detail => !detail.isSupportStaff);
  //         matchDetail.team2.playerDetails = matchDetail.team2.playerDetails.filter(detail => !detail.isSupportStaff);
  //         // console.log('matchDetail:-',JSON.stringify(matchDetail,null,2));
  //         matchDetail.team1.playerDetails = sortPlayersByCreditPoints(matchDetail.team1.playerDetails);
  //         let playerSelectCount = await model.playerSelectCount.findOne({ matchId: match_id }) || [];
  //         let contestTeamsCount = await model.contestParticipants.countDocuments({ match_id: match_id }) || [];
  //         for (let i = 0; i < matchDetail.team1.playerDetails.length; i++) {
  //           let playerlastMatchData = Object.values(playerSelectCount?.players).find((p)=> p.playerId == matchDetail.team1.playerDetails[i].id)
  //           let playerMatchData = []; // Initialize as empty
  //           if (playerlastMatchData && playerlastMatchData.lastMatches.length > 0) {
  //             let lastFiveMatches = playerlastMatchData.lastMatches.slice(-5);
  //             lastFiveMatches.reverse(); // Reverse to maintain chronological order
  //             for (const match of lastFiveMatches) {
  //               playerMatchData.push({
  //                 label: `v ${match?.oppTeamName}`,
  //                 value: match?.Points, // Using match.runs directly
  //               });
  //             }
  //           }
  //           const calculatePercentage = (count, total) => total > 0 ? ((count / total) * 100).toFixed(1) + '%' : '0%';
  //           let playerStats = [
  //             { label: "%Sel", value: calculatePercentage(playerlastMatchData?.selectionCount, contestTeamsCount) },
  //             { label: "%C", value: calculatePercentage(playerlastMatchData?.captainCount, contestTeamsCount) },
  //             { label: "%VC", value: calculatePercentage(playerlastMatchData?.viceCaptainCount, contestTeamsCount) },
  //           ];
  //           // console.log("🚀 ~ module.playersListByMatch= ~ playerStats:", playerStats)

  //           // Append player stats, oldData, and playerMatchData (even if empty)
  //           let finalPlayerData = playerMatchData.flat();

  //           matchDetail.team1.playerDetails[i].selectionPercentage = playerStats[0].value;
  //           matchDetail.team1.playerDetails[i].captainPercentage = playerStats[1].value;
  //           matchDetail.team1.playerDetails[i].viceCaptainPercentage = playerStats[2].value;
  //           matchDetail.team1.playerDetails[i].data = finalPlayerData;
  //         }
  //         // console.log("🚀 ~ module.playersListByMatch= ~ matchDetail.team1.playerDetails:", JSON.stringify(matchDetail.team1.playerDetails))
  //         matchDetail.team2.playerDetails = sortPlayersByCreditPoints(matchDetail.team2.playerDetails);

  //         for (let i = 0; i < matchDetail.team2.playerDetails.length; i++) {
  //           let playerlastMatchData = Object.values(playerSelectCount?.players).find((p)=> p.playerId == matchDetail?.team2?.playerDetails[i].id)
  //           let playerMatchData = []; // Initialize as empty
  //           if (playerlastMatchData && playerlastMatchData.lastMatches.length > 0) {
  //             let lastFiveMatches = playerlastMatchData.lastMatches.slice(-5);
  //             lastFiveMatches.reverse(); // Reverse to maintain chronological order
  //             for (const match of lastFiveMatches) {
  //               playerMatchData.push({
  //                 label: `v ${match?.oppTeamName}`,
  //                 value: match?.Points, // Using match.runs directly
  //               });
  //             }
  //           }
  //           const calculatePercentage = (count, total) => total > 0 ? ((count / total) * 100).toFixed(1) + '%' : '0%';
  //           let playerStats = [
  //             { label: "%Sel", value: calculatePercentage(playerlastMatchData?.selectionCount, contestTeamsCount) },
  //             { label: "%C", value: calculatePercentage(playerlastMatchData?.captainCount, contestTeamsCount) },
  //             { label: "%VC", value: calculatePercentage(playerlastMatchData?.viceCaptainCount, contestTeamsCount) },
  //           ];
  //           // console.log("🚀 ~ module.playersListByMatch= ~ playerStats:", playerStats)
  //           let finalPlayerData = playerMatchData.flat();

  //           matchDetail.team2.playerDetails[i].selectionPercentage = playerStats[0].value;
  //           matchDetail.team2.playerDetails[i].captainPercentage = playerStats[1].value;
  //           matchDetail.team2.playerDetails[i].viceCaptainPercentage = playerStats[2].value;
  //           matchDetail.team2.playerDetails[i].data = finalPlayerData;
  //         }

  //         let leanbackData = await model.leanBackMatch.countDocuments({ 'data.matchHeader.matchId': match_id });
  //         let isMatchStarted = false;
  //         if (leanbackData > 0) {
  //           isMatchStarted = true;
  //         }

  //         let isEmpty = (obj) => Object.keys(obj).length === 3;
  //         if (matchDetail?.tossResults && isEmpty(matchDetail?.tossResults)) {
  //           let decision = matchDetail?.tossResults.decision == 'Bowling' ? 'bowl' : 'bat'
  //           matchDetail.tossResults.msg = `${matchDetail?.tossResults.tossWinnerName} opt to ${decision}`;
  //         } else {
  //           matchDetail.tossResults.msg = ""
  //         }
  //         // console.log("🚀 ~ module.playersListByMatch= ~ matchDetail:*********", matchDetail);

  //         return res.status(200).send({
  //           status: "success",
  //           message: "Players list fetched successfully!",
  //           data: matchDetail,
  //           isMatchStarted: isMatchStarted
  //         })
  //       } else {
  //         res.status(400).send({
  //           status: "error",
  //           message: "Players not Found",
  //           data: null,
  //           isMatchStarted: false
  //         })
  //       }
  //     } else {
  //       await model.matchPlayers.deleteOne({ matchId: match_id });
  //       return res.status(400).send({
  //         status: "error",
  //         message: "Players not Found",
  //         data: null,
  //         isMatchStarted: false
  //       })
  //     }
  //   } catch (error) {
  //     console.log('Catch error in playersListByMatch', error);
  //     res.status(error?.response?.data?.error?.http_status_code || 400).send({
  //       status: "error",
  //       message: "Something went wrong!"
  //     })
  //   }
  // }

  module.playersListByMatch = async (req, res) => {
    try {
      console.log('playersListByMatch req.body:', req.body);
      const { match_id } = req.body;
  
      let matchDetail = await model.matchInfo.findOne({ matchId: match_id });
      matchDetail = matchDetail?.data.matchInfo || await getSingleMatch(match_id);
  
      const teamPlayerInfo = await model.matchPlayers.findOne({ matchId: match_id });
      if (!teamPlayerInfo || Object.keys(teamPlayerInfo?.teams).length !== 2) {
        await model.matchPlayers.deleteOne({ matchId: match_id });
        return res.status(400).send({
          status: "error",
          message: "Players not Found",
          data: null,
          isMatchStarted: false
        });
      }
  
      // Extract player details for both teams
      matchDetail.team1.playerDetails = Object.values(teamPlayerInfo.teams[matchDetail.team1.id]?.players || {});
      matchDetail.team2.playerDetails = Object.values(teamPlayerInfo.teams[matchDetail.team2.id]?.players || {});
  
      const removeUnnecessaryMatchFields = (match) => {
        const fieldsToRemove = ['livestreamEnabledGeo', 'revisedTarget', 'series', 'umpire1', 'umpire2', 'umpire3', 'result', 'venue'];
        fieldsToRemove.forEach(field => delete match[field]);
      };
  
      const sortPlayersByCreditPoints = (players) =>
        players.filter(p => !p.isSupportStaff).sort((a, b) => b.credit_points - a.credit_points);
  
      const calculatePercentage = (count, total) =>
        total > 0 ? ((count / total) * 100).toFixed(1) + '%' : '0%';
  
      const populatePlayerStats = (players, playerSelectCountMap, contestTeamsCount) => {
        players.forEach(player => {
          const playerStats = playerSelectCountMap.find(p => p.playerId == player.id);
          const lastMatches = playerStats?.lastMatches?.slice(-5).reverse() || [];
  
          const matchData = lastMatches.map(match => ({
            label: `v ${match?.oppTeamName}`,
            value: match?.Points
          }));
  
          player.selectionPercentage = calculatePercentage(playerStats?.selectionCount, contestTeamsCount);
          player.captainPercentage = calculatePercentage(playerStats?.captainCount, contestTeamsCount);
          player.viceCaptainPercentage = calculatePercentage(playerStats?.viceCaptainCount, contestTeamsCount);
          player.data = matchData;
        });
      };
  
      removeUnnecessaryMatchFields(matchDetail);
  
      const playerSelectCount = await model.playerSelectCount.findOne({ matchId: match_id });
      const contestTeamsCount = await model.contestParticipants.countDocuments({ match_id: match_id });
  
      matchDetail.team1.playerDetails = sortPlayersByCreditPoints(matchDetail.team1.playerDetails);
      matchDetail.team2.playerDetails = sortPlayersByCreditPoints(matchDetail.team2.playerDetails);
  
      const playerSelectMap = Object.values(playerSelectCount?.players || {});
      populatePlayerStats(matchDetail.team1.playerDetails, playerSelectMap, contestTeamsCount);
      populatePlayerStats(matchDetail.team2.playerDetails, playerSelectMap, contestTeamsCount);
      let completeMatchDetail = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
      completeMatchDetail = completeMatchDetail?.data || {};
      const scoreCard = completeMatchDetail?.scoreCard || [];
      const isMatchStarted = scoreCard.length > 0;
  
      const toss = matchDetail?.tossResults;
      const isTossValid = toss && Object.keys(toss).length === 3;
      matchDetail.tossResults.msg = isTossValid
        ? `${toss.tossWinnerName} opt to ${toss.decision === 'Bowling' ? 'bowl' : 'bat'}`
        : '';
  
      return res.status(200).send({
        status: "success",
        message: "Players list fetched successfully!",
        data: matchDetail,
        isMatchStarted
      });
    } catch (error) {
      console.log('Catch error in playersListByMatch', error);
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!"
      });
    }
  };
  

  module.teamPreview = async (req, res) => {
    try {
      console.log('teamPreview req.body:-', req.body);
      const { contest_id, match_id, team_name, user_id } = req.body
      const participants = await model.contestParticipants.findOne({
        contest_id: contest_id, user_id: user_id, match_id: match_id, team_name: team_name
      }).populate({
        path: "user_id"
      })
      let playerId, teamId, matchId;
      let playerOfMatch = '';
      if (participants) {
        let players = [];
        for (let i = 0; i < participants.player_list.length; i++) {
          
          playerId = participants?.player_list[i]?.player_id;
          teamId = participants?.player_list[i]?.teamId;
          matchId = participants?.player_list[i]?.match_id;
          
          let matchPlayers = await model.matchPlayers.findOne({ matchId: matchId });
          let playersData;
          if (matchPlayers) {
            let players = matchPlayers.teams[teamId].players;
            Object.entries(players).forEach(([key, val]) => {
              if (val.id == playerId) {
                playersData = val
              }
            });
          }
          let playerCurrentMatchScore = [];
          if (playersData) {
            let runsBonus = '0';
            if (playersData?.runs > 30 && playersData?.runs <= 50) {
              runsBonus = '30+';
            } else if (playersData?.runs > 50 && playersData?.runs <= 100) {
              runsBonus = '50+';
            } else if (playersData?.runs > 100) {
              runsBonus = '100+';
            }
            playerCurrentMatchScore = [
              { event: "Playing", points: playersData?.isPlaying == 1 ? 4 : 0, actual: playersData?.isPlaying == 1 ? 'Yes' : 'No' },
              { event: "Runs", points: playersData?.runsPoints || 0, actual: playersData?.runs || 0 },
              { event: "Fours", points: playersData?.foursPoints || 0, actual: playersData?.fours || 0 },
              { event: "Sixes", points: playersData?.sixesPoints || 0, actual: playersData?.sixes || 0 },
              { event: "S/R", points: playersData?.srPoints || 0, actual: playersData?.sr || 0 },
              { event: "Balls Faced", points: playersData?.ballsFacedPoint || 0, actual: playersData?.ballsFaced || 0 },
              { event: "30/50/100", points: playersData?.runsBonusPoints || 0, actual: runsBonus || 0 },
              { event: "Duck", points: playersData?.duckPoints || 0, actual: playersData?.duck || 0 },
              { event: "Overs Bowled", points: playersData?.oversBowledPoint || 0, actual: playersData?.oversBowled || 0 },
              { event: "Wickets", points: playersData?.wicketsPoints || 0, actual: playersData?.wickets || 0 },
              { event: "Wicket Bonus", points: playersData?.wicketBonusPoints || 0, actual: playersData?.wicketBonus || 0 },
              { event: "Maiden Over", points: playersData?.maidenOverPoints || 0, actual: playersData?.maidenOver || 0 },
              { event: "E/R", points: playersData?.erPoints || 0, actual: playersData?.er || 0 },
              { event: "Catch", points: playersData?.catchesPoints || 0, actual: playersData?.catchesCount || 0 },
              { event: "Catch Bonus", points: playersData?.catchBonusPoints || 0, actual: playersData?.catchBonus || 0 },
              { event: "Run Out/Stumping", points: playersData?.runOutStumpingPoints || 0, actual: playersData?.runOutStumping || 0 },
              { event: "Player of Match", points: playersData?.playerOfMatchPoints || 0, actual: playersData?.playerOfMatch || 0 },
              /* {event:"LBW",points:playersData?.lbwPoints || 0,actual:playersData?.lbw || 0}, */
            ];
            if (playersData?.playerOfMatch == 'Yes') {
              playerOfMatch = 'Player Of The Match';
            }
          }else{
            playerCurrentMatchScore = [
              { event: "Playing", points: 0, actual: 'No' },
              { event: "Runs", points: 0, actual: 0 },
              { event: "Fours", points: 0, actual: 0 },
              { event: "Sixes", points: 0, actual: 0 },
              { event: "S/R", points: 0, actual: 0 },
              { event: "Balls Faced", points: 0, actual: 0 },
              { event: "30/50/100", points: 0, actual: 0 },
              { event: "Duck", points: 0, actual: 0 },
              { event: "Overs Bowled", points: 0, actual: 0 },
              { event: "Wickets", points: 0, actual: 0 },
              { event: "Wicket Bonus", points: 0, actual: 0 },
              { event: "Maiden Over", points: 0, actual: 0 },
              { event: "E/R", points: 0, actual: 0 },
              { event: "Catch", points: 0, actual: 0 },
              { event: "Catch Bonus", points: 0, actual: 'No' },
              { event: "Run Out/Stumping", points: 0, actual: 0 },
              { event: "Player of Match", points: 0, actual: 'No' },
            ];
          }

          players.push({
            player_id: participants?.player_list[i]?.player_id,
            player_name: participants?.player_list[i]?.player_name,
            player_image: participants?.player_list[i]?.player_image,
            credit_points: participants?.player_list[i]?.credit_points,
            isCaptain: participants?.player_list[i]?.isCaptain,
            isViceCaptain: participants?.player_list[i]?.isViceCaptain,
            role: participants?.player_list[i]?.role,
            teamName: participants?.player_list[i]?.teamName,
            teamImage: participants?.player_list[i]?.teamImage,
            teamId: participants?.player_list[i]?.teamId,
            // team_code: participants.player_list[i].team_code,
            // flag: participants.player_list[i]?.flag,
            // tournament_key: participants.player_list[i].tournament_key,
            match_id: participants?.player_list[i]?.match_id,
            contest_id: participants?.player_list[i]?.contest_id,
            points: participants?.player_list[i].points ? participants?.player_list[i].points : 0,
            playerCurrentMatchScore: playerCurrentMatchScore,
            playerOfMatch: playerOfMatch,
          })
        }
        let matchDetail = await model.matchInfo.findOne({ matchId: match_id })
        let tossResults = '';
        if (['rain','delay'].includes(matchDetail?.data?.matchInfo?.state)) {
          tossResults = matchDetail?.data?.matchInfo?.status;
        } else if (matchDetail?.data?.matchInfo?.tossResults && Object.keys(matchDetail?.data?.matchInfo?.tossResults).length === 3) {
          let decision = matchDetail?.data?.matchInfo?.tossResults.decision == 'Bowling' ? 'bowl' : 'bat'
          tossResults = `${matchDetail?.data?.matchInfo?.tossResults.tossWinnerName} opt to ${decision}`;
        }
        // let isMatch = await model.matchScoresData.findOne({ 'data.matchHeader.matchId': match_id });
        let contestDetails = await model.contest.findById(contest_id);
        const modifiedPlayerDetails = {
          // isTeamEditable: (isMatch && isMatch?.data?.scoreCard.length > 0) ? false : participants?.isTeamEditable,
          isTeamEditable: (matchDetail?.data?.matchInfo?.state === 'delay' && participants?.isTeamEditable) ? true :(contestDetails && contestDetails?.contest_status == 'Upcoming') ? true : participants?.isTeamEditable,
          tossResults: tossResults,
          playerData: players
        }
        return res.status(200).send({
          status: "success",
          message: "Players list fetched successfully!",
          data: { ...modifiedPlayerDetails }
        })
      } else {
        return res.status(200).send({
          status: "success",
          message: "Team Not Found!",
          data: []
        })
      }

    } catch (error) {
      console.log('Catch error in teamPreview', error);
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }
  module.getCarousels = async (req, res) => {
    try {
      const carouselData = await model.carousel.find({ status: "active" }).sort({ sequence: 1 })
      return res.status(200).send({
        status: "success",
        message: "Carousels fetched successfully!",
        data: carouselData
      })
    } catch (error) {
      return res.status(400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }
  module.playerLastFiveMatches = async (req, res) => {
    try {
      console.log('playerLastFiveMatches req.body:', req.body);
      const { playerId, matchFormat, user_id } = req.body
      const lastMatches = await model.playersLastMatches.findOne({
        matchFormat: matchFormat, playerId: playerId
      })
      if (lastMatches) {
        let lastFiveMatches = lastMatches.matches.slice(-5);
        let playerLastMatch = [];
        for (const lastMatche of lastFiveMatches) {
          playerLastMatch.push({
            player_id: lastMatche.batId,
            player_name: lastMatche.batName,
            player_image: '',
            runs: lastMatche.runs,
            balls: lastMatche.balls,
            fours: lastMatche.fours,
            sixes: lastMatche.sixes,
            strikeRate: lastMatche.strikeRate,
            outDesc: lastMatche.outDesc,
            wicketCode: lastMatche.wicketCode,
            points: lastMatche.points,
          })
        }
        return res.status(200).send({
          status: "success",
          message: "Player last matches data",
          data: playerLastMatch
        })
      } else {
        return res.status(200).send({
          status: "success",
          message: "Match Not Found!",
          data: []
        })
      }

    } catch (error) {
      console.log('Catch error in playerLastFiveMatches', error);
      res.status(error?.response?.data?.error?.http_status_code || 400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }
  return module
};
