module.exports = function () {
  const module = {};

  module.admin = require("./Admin");
  module.user = require("./User");
  module.ageVerification = require("./AgeVerification");
  module.forgotPasswordOtp = require("./ForgotPasswordOtp");
  module.templates = require("./Templates.js");
  module.contest = require("./Contest.js");
  module.match = require("./Match.js");
  module.matchesList = require("./MatchesList.js");
  module.iplMatchesList = require("./iplMatchesList.js");
  module.monkeyPicks = require("./MonkeyPicks.js");
  module.picksParticipant = require("./PicksParticipant.js");
  module.userPicks = require("./UserPicks.js");
  module.privatePicks = require("./PrivatePicks.js");
  module.matchInfo = require("./MatchInfo.js");
  module.leanBackMatch = require("./leanBackMatch.js");
  module.leanBackMatchDemo = require("./leanBackMatchDemo.js");
  module.tournament = require("./Tournament.js");
  module.association = require("./Association.js");
  module.contestParticipants = require("./ContestParticipant");
  module.carousel = require("./Carousel.js");
  module.registrationOtp = require("./RegistrationOtp.js");
  module.roanuzAuthTokens = require("./RoanuzAuthTokens.js");
  module.role = require("./Role.js");
  module.session = require("./Session.js");
  module.genericMatchData = require("./GenericMatchData.js");
  module.matchScoresData = require("./MatchScoresData.js");
  module.genericFantasyPoints = require("./GenericFantasyPointsData.js");
  module.referCode = require("./ReferCode.js");
  module.setting = require("./Setting.js");
  module.cms = require("./CMS.js");
  module.commentaries = require("./commentaries.js");
  module.fantasyPoints = require("./FantasyPointSystem.js");
  module.notification = require("./Notification.js");
  module.faq = require('./FAQ.js')
  module.matchPlayers = require("./MatchPlayers.js");
  module.playerInfo = require("./PlayerInfo.js");
  module.playersLastMatches = require("./PlayersLastMatches.js");
  module.kyc = require("./KYC.js");
  module.withdraw = require("./Withdraw.js");
  module.transaction = require("./Transaction.js");
  module.playerSelectCount = require("./PlayerSelectCount.js");

  return module;
};
