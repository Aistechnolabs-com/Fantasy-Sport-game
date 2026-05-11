module.exports = (services, model) => {
  const module = {};

  module.auth = require('./auth.js')(services, model);
  module.carousels = require('./carouselManagement.js')(services, model);
  module.contests = require('./contestManagement.js')(services, model);
  module.playerCredits = require('./playerCreditsManagement.js')(services, model);
  module.templates = require('./templatesManagement.js')(services, model);
  module.users = require('./userManagement.js')(services, model);
  module.subAdmin = require('./subAdminManagement.js')(services, model);
  module.roles = require('./rolesManagement.js')(services, model);
  module.dashboard = require('./dashboard.js')(services, model);
  module.settings = require('./settings.js')(services, model);
  module.referral = require('./referralController.js')(services, model);
  module.notification = require('./notifications.js')(services, model);
  module.cms = require('./cmsController.js')(services, model);
  module.fantasyPoint = require('./fantasyPointsController.js')(services, model);
  module.kyc = require('./kycManagement.js')(services, model);
  module.withdraw = require('./withrawRequests.js')(services, model);
  module.deposit = require('./depositManagement.js')(services, model);
  module.transaction = require('./transactionManagement.js')(services,model);
  module.wallet = require('./walletManagement.js')(services,model);
  module.monkeyPicks = require('./monkeyPicksManagement.js')(services, model);

  return module
}