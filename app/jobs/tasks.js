const cricketAPI = require('./../utils/cricketAPI.js');
const models = require('../models/index.js')();
const jobs = {}

jobs.getAndUpdateTournaments = async function () {
  try {
    console.log("running getAndUpdateTournaments cronjob...");
    let associations = await models.association.find({}).select({ _id: 0, association_key: 1 });
    for (let i = 0; i < associations.length; i++) {
      const association = associations[i].association_key;
      await cricketAPI.updateTournamentsInDatabase(association);
    }
    return true;
  } catch (error) {
    console.log("Error while running getAndUpdateTournaments cronjob",error);
  }
}

jobs.getAndUpdateMatches = async function () {
  try {
    console.log("running getAndUpdateMatches cronjob...");
    await cricketAPI.updateMatchesInDatabase();
    return true;
  } catch (error) {
    console.log("Error while running getAndUpdateMatches cronjob", error);
  }
}


module.exports = {...jobs};