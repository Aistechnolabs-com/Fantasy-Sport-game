
module.exports = (cronJob, model, controllers) => {

    /* ------------------------------------------- START : Cron ------------------------------------------- */

    // Every 20 sec call ->      "*/20 * * * * *"
    // Every 1 minute call ->    "* * * * *"
    // Every 2 minutes call ->   "*/2 * * * *"
    // Every 5 minutes call ->   "*/5 * * * *"

    new cronJob(
        "*/15 * * * * *",
        async function () {
            //  00 01 06   6:1 am
            console.log('fantasyPoint cron run', new Date())
            if (global.setting.isFantasyPoint) {
                controllers.user.fantasyPoint.fantasyPoint()
                controllers.user.fantasyPoint.winningPointsUpdateOnMonkeyPicks()
            }
        },
        null,
        true,
        "Asia/Kolkata"
    );

    new cronJob(
        "* * * * *",
        async function () {
            console.log('updateMatchList cron run', new Date())
            if (global.setting.isFantasyPoint) {
                controllers.user.fantasyPoint.updateMatchList();
                controllers.user.matches.featuredMatchesBroadcast('upcoming');
                controllers.user.fantasyPoint.updateContestDetails()
            }
        },
        null,
        true,
        "Asia/Kolkata"
    );

    new cronJob(
        "*/2 * * * *",
        async function () {
            console.log('***************cron for contest status update***************')
            if (global.setting.isMatchList) {
                controllers.user.fantasyPoint.PlayingXIUpdate()
                controllers.user.fantasyPoint.updateMatchesList()
            }
        },
        null,
        true,
        "Asia/Kolkata"
    );

    new cronJob(
        "*/5 * * * *",
        async function () {
            //  00 01 06   6:1 am
            console.log('cron run for match data added')
            if (global.setting.isMatchList) {
                controllers.user.fantasyPoint.getMatchList()
                controllers.user.contestCreation.contestCreation()
            }
        },
        null,
        true,
        "Asia/Kolkata"
    );

    new cronJob(
        "0 */12 * * *",
        async function () {
            console.log('Running the job every 12 hours for salaryAndlastFiveMatch Update');
            controllers.user.fantasyPoint.salaryAndlastFiveMatchUpdate();
        },
        null,
        true,
        "Asia/Kolkata"
    );

    // Testing cron
    // Cron job to run every 3 hours (e.g., 0:00, 3:00, 6:00, ...)
    // new cronJob(
    //   "*/5 * * * *",
    //   // "* * * * *",
    //   async function () {
    //     console.log('***************Salary calculation cron ***************')
    //       controllers.user.salaryCalulation.salaryCalculation()
    //   },
    //   null,
    //   true,
    //   "Asia/Kolkata"
    // );

    /* ------------------------------------------- END : Cron ------------------------------------------- */

}
