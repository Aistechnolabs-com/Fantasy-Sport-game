const CronJob = require('cron').CronJob;
const tasks = require('./tasks.js');
module.exports = () => {
  console.log("Loading CronJobs....");
  //0 6,12,18 * * * <---Three times a day  00 10 00 * * *<---- every midnight
  //Run 3 Times a day
  // new CronJob('00 00 6,12,18 * * *', async function () { tasks.getAndUpdateMatches() }, null, true);
  //Update Tournaments On Starting of every day
  new CronJob('00 00 00 * * *', tasks.getAndUpdateTournaments, null, true);

}