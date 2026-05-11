const { getSingleMatchWithDetails } = require("./../../utils/cricketAPI.js");
module.exports = (io, services, model) => {
  const module = {};

  // module.contestCreation = async () => {
  //   try {
  //     console.log('contestCreation api call');
  //     let matchPlayers = await model.matchPlayers.find({type:'upcoming'});
  //     for (let matchPlayer of matchPlayers) {
  //       let templateData = await model.templates.find({matchFormat:matchPlayer.matchFormat,status:true});
  //       for (let template of templateData) {
  //         if(template?.participate_type == 'limit'){
  //           let contestData = await model.contest.findOne({'match_details.matchInfo.matchId': matchPlayer?.matchId,templateId:template._id, contest_status: "Upcoming"}, null, { sort: { _id: -1 } });
  //           if(!contestData || (contestData && contestData.joinCount >= contestData.contest_size)){
  //             let contest_category = '';
  //             if (template?.contest_size >= 10000) {
  //               contest_category = "Big";
  //             } else if (template?.contest_size < 10000 && template?.contest_size > 2) {
  //               contest_category = "Small";
  //             } else {
  //               contest_category = "Head 2 Head";
  //             }
  //             let match = await model.matchInfo.findOne({matchId:matchPlayer?.matchId})
  //             if(match){
  //               match = match?.data;
  //             }else{
  //               match = await getSingleMatchWithDetails(matchPlayer?.matchId);
  //             }
  //             await model.contest.create({
  //               contest_name: template?.template_name,
  //               contest_type: template?.contest_type,
  //               template_type: template?.template_type,
  //               participate_type: template?.participate_type,
  //               matchFormat: template.matchFormat,
  //               templateId: template._id,
  //               contest_category: contest_category,
  //               teams_per_user: template?.teams_per_user,
  //               contest_size: template?.contest_size,
  //               entry_fees: template?.entry_fees,
  //               no_of_winners: template?.no_of_winners,
  //               admin_profit: template?.admin_profit,
  //               auto_prize_breakdowns: template?.auto_prize_breakdowns,
  //               active_status: template?.status,
  //               estimated_price_pool: template?.estimated_price_pool,
  //               contest_status: "Upcoming",
  //               match_details: match,
  //               matchId:match?.matchInfo?.matchId,
  //               createdBy: template?.createdBy
  //             });
  //           }
  //         }else{
  //           let contestData = await model.contest.findOne({'match_details.matchInfo.matchId': matchPlayer?.matchId,participate_type :'no_limit',templateId:template._id, contest_status: "Upcoming"}, null, { sort: { _id: -1 } });
  //           if(!contestData){
  //             let contest_category = '';
  //             if (template?.contest_size >= 10000) {
  //               contest_category = "Big";
  //             } else if (template?.contest_size < 10000 && template?.contest_size > 2) {
  //               contest_category = "Small";
  //             } else {
  //               contest_category = "Head 2 Head";
  //             }
  //             let match = await model.matchInfo.findOne({matchId:matchPlayer?.matchId})
  //             if(match){
  //               match = match?.data;
  //             }else{
  //               match = await getSingleMatchWithDetails(matchPlayer?.matchId);
  //             }
  //             await model.contest.create({
  //               contest_name: template?.template_name,
  //               contest_type: template?.contest_type,
  //               template_type: template?.template_type,
  //               participate_type: template?.participate_type,
  //               matchFormat: template.matchFormat,
  //               templateId: template._id,
  //               contest_category: contest_category,
  //               teams_per_user: template?.teams_per_user,
  //               contest_size: template?.contest_size,
  //               entry_fees: template?.entry_fees,
  //               no_of_winners: template?.no_of_winners,
  //               admin_profit: template?.admin_profit,
  //               auto_prize_breakdowns: template?.auto_prize_breakdowns,
  //               active_status: template?.status,
  //               estimated_price_pool: template?.estimated_price_pool,
  //               contest_status: "Upcoming",
  //               match_details: match,
  //               matchId:match?.matchInfo?.matchId,
  //               createdBy: template?.createdBy
  //             });
  //           }
  //         }
  //       }
  //     }
      
  //   } catch (error) {
  //     console.log("error in contestCreation", error);
  //   }
  // }

  module.contestCreation = async () => {
    try {
      console.log('contestCreation api call');
  
      // 1️⃣ Get all upcoming match players
      const matchPlayers = await model.matchPlayers.find({ type: 'upcoming' }).lean();
      if (!matchPlayers.length) return;
  
      const matchIds = [...new Set(matchPlayers.map(m => m.matchId))];
      const matchFormats = [...new Set(matchPlayers.map(m => m.matchFormat))];
  
      // 2️⃣ Get all active templates for those formats (ONE query)
      const templates = await model.templates.find({
        matchFormat: { $in: matchFormats },
        status: true
      }).lean();
  
      if (!templates.length) return;
  
      // 3️⃣ Get all existing upcoming contests for those matches (ONE query)
      const existingContests = await model.contest.find({
        'match_details.matchInfo.matchId': { $in: matchIds },
        contest_status: "Upcoming"
      })
      .sort({ _id: -1 })
      .lean();
  
      // Map for quick lookup
      const contestMap = new Map();
      for (let c of existingContests) {
        const key = `${c.matchId}_${c.templateId}_${c.participate_type}`;
        if (!contestMap.has(key)) contestMap.set(key, c);
      }
  
      // 4️⃣ Fetch all match info at once
      const matchInfos = await model.matchInfo.find({ matchId: { $in: matchIds } }).lean();
      const matchInfoMap = new Map(matchInfos.map(m => [m.matchId, m.data]));
  
      const bulkOps = [];
  
      // 5️⃣ Build contests in memory
      for (let matchPlayer of matchPlayers) {
        const match = matchInfoMap.get(matchPlayer.matchId) ||
          await getSingleMatchWithDetails(matchPlayer.matchId); // fallback only if missing
  
        const formatTemplates = templates.filter(t => t.matchFormat === matchPlayer.matchFormat);
  
        for (let template of formatTemplates) {
          const key = `${matchPlayer.matchId}_${template._id}_${template.participate_type}`;
          const contestData = contestMap.get(key);
  
          if (template.participate_type === 'limit') {
            if (contestData && contestData.joinCount < contestData.contest_size) continue;
          } else {
            if (contestData) continue;
          }
  
          let contest_category = template.contest_size >= 10000
            ? "Big"
            : template.contest_size > 2
              ? "Small"
              : "Head 2 Head";
  
          bulkOps.push({
            insertOne: {
              document: {
                contest_name: template.template_name,
                contest_type: template.contest_type,
                template_type: template.template_type,
                participate_type: template.participate_type,
                matchFormat: template.matchFormat,
                templateId: template._id,
                contest_category,
                teams_per_user: template.teams_per_user,
                contest_size: template.contest_size,
                entry_fees: template.entry_fees,
                no_of_winners: template.no_of_winners,
                admin_profit: template.admin_profit,
                auto_prize_breakdowns: template.auto_prize_breakdowns,
                active_status: template.status,
                estimated_price_pool: template.estimated_price_pool,
                contest_status: "Upcoming",
                match_details: match,
                matchId: match?.matchInfo?.matchId,
                createdBy: template.createdBy
              }
            }
          });
        }
      }
  
      // 6️⃣ Bulk insert contests
      if (bulkOps.length) {
        await model.contest.bulkWrite(bulkOps);
        console.log(`${bulkOps.length} contests created`);
      }
  
    } catch (error) {
      console.log("error in contestCreation", error);
    }
  };
  
  return module
};
