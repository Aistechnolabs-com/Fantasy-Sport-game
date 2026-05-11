const config = require("../../../config/constants");
const  { getFeaturedMatches } = require("./../../utils/cricketAPI.js")

module.exports = (services, model) => {

  const module = {};

  module.dashboardView = async (req, res) => {
    try {

      //User Count
      let totalUsersCount = await model.user.countDocuments({isDeleted : false});
      let totalSubAdminCount = null
      if (req.session.admin.isMainAdmin) {
        //Sub-Admin Count
        totalSubAdminCount = await model.admin.countDocuments({ isDeleted: false, $or:[{isMainAdmin : false},{isMainAdmin:{$exists:false}}] });
      }

      //Active User Count
      let totalActiveUsersCount = await model.user.countDocuments({ isDeleted: false, status : "active" });

      /**Status in 3rd party API = ['not_started','started','completed'] */

      //Upcoming Match Count
      // let totalUpcomingMatches = await getFeaturedMatches("upcoming");

      //Completed Match Count
      // let totalCompletedMatches = await model.match.countDocuments({ status: { $in : ["Completed", "Cancelled"] } });
      // let totalCompletedMatches = await getFeaturedMatches("recent");

      //Ongoing Match Count
      // let totalOngoingMatches = await getFeaturedMatches("live");
      let totalUpcomingMatches = 0;
      let totalCompletedMatches = 0;
      let totalOngoingMatches = 0;
      let types = ['live', 'recent', 'upcoming']
      for (let i = 0; i < types.length; i++) {
        let matchData = await model.match.findOne({ type: types[i] });
        let data = matchData?.data?.typeMatches || [];
        let seriesData = 0;
        for (let k = 0; k < data.length; k++) {
          const seriesMatches = data[k].seriesMatches;
          for (let j = 0; j < seriesMatches.length; j++) {
            if (seriesMatches[j].seriesAdWrapper) {
              seriesData = seriesMatches[j].seriesAdWrapper.matches.length;
              if(types[i] == 'live'){
                totalOngoingMatches += seriesData;
              }else if(types[i] == 'recent'){
                totalCompletedMatches += seriesData;
              }else if(types[i] == 'upcoming'){
                totalUpcomingMatches += seriesData;
              }
            }
          }
        }
      }

      //Contest Created
      let totalCreatedContests = await model.contest.countDocuments({isDeleted: false});

      //Contest Created
      let totalOngoingContests = await model.contest.countDocuments({ contest_status : "Ongoing"});
     
      return res.render("admin/dashboard", {
        auth: req.session,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash('error'),
        alias: "dashboard",
        subalias: '',
        statistics: { 
          totalUsersCount, 
          totalSubAdminCount, 
          totalActiveUsersCount, 
          totalUpcomingMatches, 
          totalCompletedMatches, 
          totalOngoingMatches, 
          totalCreatedContests, 
          totalOngoingContests 
        }
      });

    } catch (error) {
      console.log('error', error);
      req.flash("error", "Something Went Wrong!");
      return res.redirect('/admin')
    }
  }
  module.getTotalUsers = async (req, res) => {
    try {
      return res.render("admin/dashboard", {
        auth: req.session,
        success: req.flash("success"),
        error: req.flash('error'),
        alias: "dashboard",
        subalias: ''
      });

    } catch (error) {
      console.log('error', error);
      req.flash("error", "Something Went Wrong!");
      return res.redirect('/admin')
    }
  }
  module.getActiveUsers = async (req, res) => {
    try {
      return res.render("admin/dashboard", {
        auth: req.session,
        success: req.flash("success"),
        error: req.flash('error'),
        alias: "dashboard",
        subalias: ''
      });

    } catch (error) {
      console.log('error', error);
      req.flash("error", "Something Went Wrong!");
      return res.redirect('/admin')
    }
  }
  module.getTotalSubAdmins = async (req, res) => {
    try {
      return res.render("admin/dashboard", {
        auth: req.session,
        success: req.flash("success"),
        error: req.flash('error'),
        alias: "dashboard",
        subalias: ''
      });

    } catch (error) {
      console.log('error', error);
      req.flash("error", "Something Went Wrong!");
      return res.redirect('/admin')
    }
  }

  return module
};