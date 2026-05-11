const rateLimit = require('express-rate-limit');
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true });
module.exports = async function (app, model, controllers, upload) {
  const middleware = require("../app/middlewares/index")(model);

  /**
   * User authentication and common routes
   */

  app.post("/user/login", authLimiter, middleware.validators.usernamePasswordValidate, controllers.userAuth.login);
  app.post("/user/logout", controllers.userAuth.logout);

  //Validate Refresh Token and Generated new token
  app.post(
    "/user/refreshToken",
    middleware.frontuser.checkRefreshToken,
    controllers.userAuth.updateAuthTokens
  );

  app.post(
    "/user/registerUser",
    [
      middleware.validators.userRegistrationValidate,
      middleware.frontuser.isvalidEmail,
      middleware.frontuser.isvalidUsername,
      middleware.frontuser.isvalidContact,
    ],
    controllers.userAuth.registerUser
  );
  app.get("/user/signupBonus", controllers.userAuth.signupBonus);
  app.post(
    "/user/isvalidUsername",
    middleware.validators.usernameValidate,
    controllers.userAuth.isvalidUsername
  );

  app.post("/user/isvalidEmail", controllers.userAuth.isvalidEmail);

  app.post(
    "/user/sendRegistrationOtp",
    controllers.userAuth.sendRegistrationOtp
  );

  app.post(
    "/user/validateRegistrationOtp",
    controllers.userAuth.validateRegistrationOtp
  );

  app.post(
    "/user/sendForgotPassEmail",
    controllers.userAuth.sendForgotPassEmail
  );

  app.post("/user/validateOTP", authLimiter, controllers.userAuth.validateOTP);

  app.post("/user/resetPassword", controllers.userAuth.resetPassword);

  app.post(
    "/user/changePassword",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.changePassword
  );

  //Validate referral code
  app.post(
    "/user/validateReferralCode",
    controllers.userAuth.isvalidReferralCode
  );

  app.get(
    "/user/getUserProfile",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.getUserProfile
  );

  app.post(
    "/user/updateProfile",
    [
      middleware.frontuser.isLoggedInUser,
      // middleware.validators.userUpdateProfileValidate,
      upload.single("profile_image"),
    ],
    controllers.userAuth.updateProfile
  );

  app.post(
    "/user/sendVerifyPhoneNumberOtp",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.sendVerifyPhoneNumberOtp
  );

  app.post(
    "/user/validateVerifyPhoneNumberOtp",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.validateVerifyPhoneNumberOtp
  );

  app.post(
    "/user/updateEmail",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.updateEmail
  );
  app.post(
    "/user/updateUsername",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.updateUsername
  );

  app.get(
    "/user/veiwBalance",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.viewBalance
  );

  app.post(
    "/user/addBalance",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.addBalance
  );

  app.get(
    "/user/referralDetails",
    [middleware.frontuser.isLoggedInUser],
    controllers.userAuth.veiwUserReferralDetails
  );

  app.post(
    "/user/updatePromotionPreference",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.togglePromotionPreference
  );

  app.post(
    "/user/updateNotificationPreference",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.toggleNotificationPreference
  );

  app.get(
    "/user/getNotification",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.getNotifications
  );

  app.get(
    "/user/getImageUrl",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.getImageUrl
  );

  /**
   * Contest Details API Routes Start
   */
  app.post("/user/contestList", controllers.contest.contestList);
  // app.get("/user/fantasyPoint", controllers.fantasyPoint.winningPrizeDistribution);

  app.get(
    "/user/contestDetails/:contestId/:matchId",
    controllers.contest.contestDetails
  );

  app.post(
    "/user/userContests",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.userContests
  );

  app.post(
    "/user/userScores",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.userScores
  );

  app.post(
    "/user/scoresInfo",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.scoresInfo
  );

  app.post(
    "/user/scoresLive",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.scoresLive
  );

  app.post(
    "/user/scoresCard",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.scoresCard
  );

  app.post(
    "/user/scoresCardDetails",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.scoresCardDetails
  );

  app.post(
    "/user/teamPlayers",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.teamPlayers
  );

  app.post(
    "/user/joinContest",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.joinContest
  );

  app.post(
    "/user/addUserTeam",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.addUserTeam
  );

  app.post(
    "/user/editUserTeam",
    middleware.frontuser.isLoggedInUser,
    controllers.contest.editUserTeam
  );

  app.get(
    "/user/otherusersteam/:contestId",
    controllers.contest.otherUsersTeam
  );

  app.get(
    "/user/completedContestdetails/:userId",
    controllers.contest.completedContestDetails
  );

  /**
   * Matches API Routes
   */
  app.get(
    "/user/featuredMatches/:match_status",
    controllers.matches.featuredMatches
  );

  app.get(
    "/user/getFantasyMatchCredits",
    controllers.matches.getFantasyMatchCredits
  );

  app.get("/user/playersStatistics/:playerId/:matchId/:teamId", controllers.matches.playersStatistics);
  app.get("/user/playersStatistics/:playerId/:matchId", controllers.matches.playersStatistics);

  app.post("/user/playersListByMatch", controllers.matches.playersListByMatch);

  app.post("/user/teamPreview", controllers.matches.teamPreview);

  app.post("/user/playerLastFiveMatches", controllers.matches.playerLastFiveMatches);

  /**
   * Carousels API Routes
   */

  app.get("/user/getCarousels", controllers.matches.getCarousels);

  /**
   * CMS API Routes
   */

  app.get("/user/termsOfServices", controllers.userCMS.termsOfServices);

  app.get("/user/privacyPolicy", controllers.userCMS.privacyPolicy);

  app.get("/user/aboutUs", controllers.userCMS.aboutUs);

  app.get(
    "/user/howToPlay",
    controllers.userCMS.howToPlay
  );

  app.get(
    "/user/fantasyPoints",
    controllers.userCMS.fantasyPoints
  );

  app.get("/user/faq", controllers.userCMS.faq);
  app.get("/user/playerPointsResetExm", controllers.fantasyPoint.playerPointsResetExm);
  // app.get("/user/playerPointsResetInMatchPlayer", controllers.fantasyPoint.playerPointsResetInMatchPlayer);
  app.get("/user/winningPrizeDistributionManual", controllers.fantasyPoint.winningPrizeDistributionManual);


  //get kyc details
  app.post(
    "/user/getKYCDetails", middleware.frontuser.isLoggedInUser, controllers.userAuth.getKYCDetails
  )

  app.get(
    "/user/otpCheck", controllers.userAuth.otpCheck
  )

  //upload kyc document
  app.post(
    "/user/uploadKYCDoc",
    [
      middleware.frontuser.isLoggedInUser,
      upload.single("document")
    ],
    controllers.userAuth.uploadKYCDoc
  )


  //user delete account
  app.post("/user/deleteAccount", middleware.frontuser.isLoggedInUser, controllers.userAuth.deleteAccount)

  //Withdraw Request
  app.post(
    "/user/withdrawRequest",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.createWithdrawRequest
  );

  //Withdraw Request
  app.get(
    "/user/withdrawStatus",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.withdrawRequestList
  );

  //Transaction List
  app.post(
    "/user/transactionList",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.transactionHistoryList
  );

  //Transaction Details
  app.post(
    "/user/transactionDetails",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.transactionDetails
  );

  /**
 * Transaction API Routes
 */
  app.post("/user/transaction/:userId",
    middleware.frontuser.isLoggedInUser,
    controllers.userAuth.makeTransaction);
  app.get("/user/success",
    // middleware.frontuser.isLoggedInUser,
    controllers.userAuth.handleSuccess);
  app.post("/user/cancel",
    // middleware.frontuser.isLoggedInUser,
    controllers.userAuth.cancel);

  //MonkeyPicks API Routes
  // Home
  app.get("/user/monkeyPicksHome",
    controllers.monkeyPicks.monkeyPicksHome);
  // Participate public contest
  app.post("/user/enterAnotherPicks",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.EnterAnotherPicks);
  app.post("/user/createAnotherPicks",
    controllers.monkeyPicks.CreateMonkeyPicks);
  app.post("/user/ParticipatePicksContest",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.ParticipatePicksContest);
  // Groups List
  app.get("/user/groupsList",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.groupsList);
  app.get("/user/myContestList",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.myContestList);
  app.post("/user/createGroup",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.createGroup);
  app.post("/user/joinGroup",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.joinGroup);
  app.post("/user/groupsLeaderboard",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.groupsLeaderboard);
  app.post("/user/addAnotherEntry",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.addAnotherEntry);
  app.post("/user/publicLeaderboard",
    middleware.frontuser.isLoggedInUser,
    controllers.monkeyPicks.publicLeaderboard);

  // contest user picks points update 
  app.post('/user/winningPointsUpdateOnMonkeyPicks',
    controllers.fantasyPoint.winningPointsUpdateOnMonkeyPicks);
  app.get('/user/updateMatchesList',
    controllers.monkeyPicks.updateMatchesList);

  app.post(
    "/user/verifyIdentity",
    controllers.userAuth.verifyIdentity
  );
};
