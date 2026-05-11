module.exports = async function (app, model, controllers, upload) {
    const middleware = require('../app/middlewares/index')(model);

    //Verify User Role
    const verifyRole = (requiredRole) => middleware.admin.authorizedAccess.bind(requiredRole);
    //Verify User Permission
    const verifyPermission = (requiredPermissions) => middleware.admin.authorizedPermission.bind(requiredPermissions);
    
    app.get('/admin', middleware.admin.loginCheck, controllers.auth.loginView)
    // app.post('/admin/loginPost', middleware.validators.adminLoginPostValidationBackend, controllers.auth.loginPost)
    app.post('/admin/loginPost', controllers.auth.loginPost)
    app.get('/admin/forgetPassword', controllers.auth.forgetPasswordView)
    app.post('/admin/forgetPasswordPost', controllers.auth.forgetPasswordPost)

    //admin reset password
    app.get('/admin/resetPassword', controllers.auth.resetPasswordView)
    app.post('/admin/resetPasswordPost', controllers.auth.resetPasswordPost)

    //Dashboard
    app.get('/admin/dashboard', middleware.admin.authenticate, controllers.dashboard.dashboardView)
    app.get('/admin/logout', middleware.admin.authenticate, controllers.auth.logout)

    //Admin Profile
    app.get('/admin/profile', middleware.admin.authenticate, controllers.auth.profileView)
    app.post('/admin/updateProfile', middleware.admin.authenticate, upload.single('profile') ,controllers.auth.updateProfile)
    app.post('/admin/changeAdminPassword', middleware.admin.authenticate, controllers.auth.changeAdminPassword)

    //[User-Management]
    app.get('/admin/userManagement', middleware.admin.authenticate,verifyRole(['userManagement']),controllers.users.useManagementView);
    app.get('/admin/getUserTable', middleware.admin.authenticate, verifyRole(['userManagement']),controllers.users.userTable);
    app.get('/admin/addUserPage', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['add']), controllers.users.userActionPage);
    app.get('/admin/editUserPage/:userId', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['edit']), controllers.users.userActionPage);
    app.get('/admin/viewUserPage/:userId', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['view']), controllers.users.viewUser);
    app.post('/admin/userManagement/addUser', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['add']), controllers.users.addUser);
    app.post('/admin/userManagement/editUser/:userId', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['edit']), controllers.users.editUser);
    app.post('/admin/userManagement/deleteUser/:userId', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['delete']), controllers.users.deleteUser);
    app.post('/admin/userManagement/changeUserStatus/:userId', middleware.admin.authenticate, verifyRole(['userManagement']), verifyPermission(['edit']), controllers.users.toggleUserStatus);
    //remote validation api
    app.post('/admin/userManagement/checkExisting', controllers.users.checkExisting);

    //[Sub-admin Management]
    app.get('/admin/subAdminManagement', middleware.admin.authenticate, controllers.subAdmin.useManagementView);
    app.get('/admin/getSubAdminTable', middleware.admin.authenticate, controllers.subAdmin.userTable);
    app.get('/admin/addSubAdminPage', middleware.admin.authenticate, controllers.subAdmin.userActionPage);
    app.get('/admin/editSubAdminPage/:userId', middleware.admin.authenticate, controllers.subAdmin.userActionPage);
    app.get('/admin/viewSubAdminPage/:userId', middleware.admin.authenticate, controllers.subAdmin.viewUser);
    app.post('/admin/subAdminManagement/addUser', middleware.admin.authenticate, controllers.subAdmin.addUser);
    app.post('/admin/subAdminManagement/editUser/:userId', middleware.admin.authenticate, controllers.subAdmin.editUser);
    app.post('/admin/subAdminManagement/deleteUser/:userId', middleware.admin.authenticate, controllers.subAdmin.deleteUser);
    app.post('/admin/subAdminManagement/changeUserStatus/:userId', middleware.admin.authenticate, controllers.subAdmin.toggleUserStatus);
    app.post('/admin/subAdminManagement/checkExisting', controllers.subAdmin.checkExisting);

    //[Role Management]
    app.get('/admin/roleManagement', middleware.admin.authenticate, controllers.roles.roleManagementView);
    app.get('/admin/getRolesTable', middleware.admin.authenticate, controllers.roles.roleTable);
    app.get('/admin/addRolePage', middleware.admin.authenticate, controllers.roles.roleActionPage);
    app.post('/admin/addRole', middleware.admin.authenticate, controllers.roles.addRole);
    app.get('/admin/editRole/:roleId', middleware.admin.authenticate, controllers.roles.roleActionPage);
    app.post('/admin/editRole/:roleId', middleware.admin.authenticate, controllers.roles.editRole);
    app.get('/admin/getUsersInRoleTable/:roleId', middleware.admin.authenticate, controllers.roles.roleAssignedUsers);
    app.post('/admin/roleManagement/changeUserRoleStatus/:userId', middleware.admin.authenticate, controllers.roles.toggleUserRoleStatus);
    app.post('/admin/roleManagement/deleteUserRole/:userId', middleware.admin.authenticate, controllers.roles.removeUserFromRole);
    app.get('/admin/viewRole/:roleId', middleware.admin.authenticate, controllers.roles.viewRole);
    app.post('/admin/deleteRole/:roleId', middleware.admin.authenticate, controllers.roles.deleteRole);

    //[Templates Management]
    app.get('/admin/templatesManagement', middleware.admin.authenticate, verifyRole(['templatesManagement']), controllers.templates.templatesManagementView);
    app.get('/admin/getTemplatesTable', middleware.admin.authenticate, verifyRole(['templatesManagement']), controllers.templates.templatesTable);
    app.get('/admin/addTemplatesPage', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['add']), controllers.templates.templatesActionPage);
    app.post('/admin/templatesManagement/addTemplates', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['add']), controllers.templates.addTemplates);
    app.get('/admin/editTemplatesPage/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['edit']), controllers.templates.templatesActionPage);
    app.get('/admin/copyTemplatesPage/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['edit']), controllers.templates.copyTemplatesPage);
    app.post('/admin/templatesManagement/changeTemplatesStatus/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['edit']), controllers.templates.toggleTemplatesStatus);
    app.post('/admin/templatesManagement/editTemplates', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['edit']), controllers.templates.editTemplates);
    app.get('/admin/viewTemplates/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['view']), controllers.templates.viewTemplates);
    app.post('/admin/templatesManagement/deleteTemplates/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['delete']), controllers.templates.deleteTemplates);
    app.get('/admin/templatesDetails/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), verifyPermission(['view']), controllers.templates.templatesDatailsView);
    app.get('/admin/templatesEntriesTable/:templateId', middleware.admin.authenticate, verifyRole(['templatesManagement']), controllers.templates.templatesEntriesTable);

    //[Contest Management]
    app.get('/admin/contestManagement', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.contests.contestManagementView);
    app.get('/admin/getContestTable', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.contests.contestTable);
    app.get('/admin/addContestPage', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['add']), controllers.contests.contestActionPage);
    app.get('/admin/getUpcomingMatchDetails', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['add']), controllers.contests.getUpcomingMatchDetails);
    app.post('/admin/contestManagement/addContest', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['add']), controllers.contests.addContest);
    app.get('/admin/editContestPage/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['edit']), controllers.contests.contestActionPage);
    app.post('/admin/contestManagement/changeContestStatus/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['edit']), controllers.contests.toggleContestStatus);
    app.post('/admin/contestManagement/editContest', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['edit']), controllers.contests.editContest);
    app.get('/admin/viewContest/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['view']), controllers.contests.viewContest);
    app.post('/admin/contestManagement/deleteContest/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['delete']), controllers.contests.deleteContest);
    app.get('/admin/contestDetails/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['view']), controllers.contests.contestDatailsView);
    app.get('/admin/contestEntriesTable/:contestId', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.contests.contestEntriesTable);

    //[Monkey Picks Management]
    app.get('/admin/monkeyPicksManagement', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), controllers.monkeyPicks.monkeyPicksManagementView);
    app.get('/admin/getMonkeyPicksTable', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), controllers.monkeyPicks.monkeyPicksTable);
    app.get('/admin/addMonkeyPicksPage', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['add']), controllers.monkeyPicks.monkeyPicksActionPage);
    app.get('/admin/editMonkeyPicksPage/:monkeyPicksId', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['edit']), controllers.monkeyPicks.monkeyPicksActionPage);
    app.post('/admin/monkeyPicksManagement/addMonkeyPicks', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['add']), controllers.monkeyPicks.addMonkeyPicks);
    app.post('/admin/monkeyPicksManagement/editMonkeyPicks', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['edit']), controllers.monkeyPicks.editMonkeyPicks);
    app.post('/admin/monkeyPicksManagement/changeMonkeyPicksStatus/:monkeyPicksId', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['edit']), controllers.monkeyPicks.toggleMonkeyPicksStatus);
    app.get('/admin/viewMonkeyPicks/:monkeyPicksId', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['view']), controllers.monkeyPicks.viewMonkeyPicks);
    app.post('/admin/monkeyPicksManagement/deleteMonkeyPicks/:monkeyPicksId', middleware.admin.authenticate, verifyRole(['monkeyPicksManagement']), verifyPermission(['delete']), controllers.monkeyPicks.deleteMonkeyPicks);

    //[TeamPlayers Management]
    app.get('/admin/playerCreditsManagement', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.playerCredits.teamPlayersView);
    app.get('/admin/getTeamList', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.playerCredits.getTeamList);
    app.get('/admin/viewTeamPlayers/:Id', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['view']), controllers.playerCredits.viewTeamPlayers);
    app.get('/admin/getPlayersList/:Id', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.playerCredits.getPlayersList);
    app.get('/admin/playerDetails/:matchId/:Id', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.playerCredits.playerDetails);
    app.post('/admin/updatePlayerDetails', middleware.admin.authenticate, verifyRole(['contestManagement']), controllers.playerCredits.updatePlayerDetails);
    app.post('/admin/teamPlayersManagement/deleteTeam/:Id', middleware.admin.authenticate, verifyRole(['contestManagement']), verifyPermission(['delete']), controllers.playerCredits.deleteTeam);

    //[Fantasy Point System]
    app.get('/admin/fantasyPointSystem', middleware.admin.authenticate, verifyRole(['fantasyPointsManagement']), controllers.fantasyPoint.fantasyPointSystem);
    app.get('/admin/getFantsyPoints/:format', middleware.admin.authenticate, verifyRole(['fantasyPointsManagement']), controllers.fantasyPoint.getFantasyPoints);
    app.post('/admin/fantasyPointSystem/updatePoints/:format', middleware.admin.authenticate, verifyRole(['fantasyPointsManagement']), verifyPermission(['edit']), controllers.fantasyPoint.updateFantasyPoints);

    //[Referral Management]
    app.get('/admin/referralManagement', middleware.admin.authenticate, verifyRole(['referralManagement']), controllers.referral.referralManagementView);
    app.get('/admin/getReferralTable', middleware.admin.authenticate, verifyRole(['referralManagement']), controllers.referral.referralTable);
    app.post('/admin/saveReferralBonusData', middleware.admin.authenticate, verifyRole(['referralManagement']), verifyPermission(['edit']), controllers.referral.saveReferralBonusData);
    app.get('/admin/userReferralView/:referralId', middleware.admin.authenticate, verifyRole(['referralManagement']), verifyPermission(['view']), controllers.referral.userReferralDatailsView);
    app.get('/admin/userReferralTable/:referralId', middleware.admin.authenticate, verifyRole(['referralManagement']), controllers.referral.userReferralDatailsTable);


    //[Notification Management]
    app.get('/admin/notificationManagement', middleware.admin.authenticate, controllers.notification.notificationManagementView);
    app.get('/admin/getNotificationTable', middleware.admin.authenticate, controllers.notification.notificationTable);
    app.get('/admin/getNotification', middleware.admin.authenticate, controllers.notification.getNotification);

    //[Carousel-Management]
    app.get('/admin/carouselManagement', middleware.admin.authenticate, controllers.carousels.carouselManagementView);
    app.get('/admin/getCarouselTable', middleware.admin.authenticate, controllers.carousels.carouselTable);
    app.get('/admin/addCarouselPage', middleware.admin.authenticate, controllers.carousels.carouselActionPage);
    app.get('/admin/editCarouselPage/:carouselId', middleware.admin.authenticate, controllers.carousels.carouselActionPage);
    app.get('/admin/viewCarouselPage/:carouselId', middleware.admin.authenticate, controllers.carousels.viewCarousel);
    app.post('/admin/carouselManagement/addCarousel', middleware.admin.authenticate, upload.single('image'), controllers.carousels.addCarousel);
    app.post('/admin/carouselManagement/editCarousel/:carouselId', middleware.admin.authenticate, upload.single('image'), controllers.carousels.editCarousel);
    app.post('/admin/carouselManagement/deleteCarousel/:carouselId', middleware.admin.authenticate, controllers.carousels.deleteCarousel);
    app.post('/admin/carouselManagement/changeCarouselStatus/:carouselId', middleware.admin.authenticate, controllers.carousels.toggleCarouselStatus);

    //[CMS Management]
    app.get('/admin/cmsManagement', middleware.admin.authenticate, verifyRole(['cmsManagement']), controllers.cms.cmsManagementView);
    app.get('/admin/getCMSTable', middleware.admin.authenticate, verifyRole(['cmsManagement']), controllers.cms.cmsTable);
    // app.get('/admin/addCMS', middleware.admin.authenticate, verifyRole(['cmsManagement']), verifyPermission(['add']), controllers.cms.addCMSPage);
    // app.post('/admin/addCMS', middleware.admin.authenticate, verifyRole(['cmsManagement']), verifyPermission(['add']), controllers.cms.addCMS);
    app.get('/admin/editCMS/:cmsId', middleware.admin.authenticate, verifyRole(['cmsManagement']), verifyPermission(['edit']), controllers.cms.editCMSPage);
    app.post('/admin/editCMS/:cmsId', middleware.admin.authenticate, verifyRole(['cmsManagement']), verifyPermission(['edit']), controllers.cms.editCMS);

    //[FAQ-Management]
    app.get('/admin/faqManagement', middleware.admin.authenticate, verifyRole(['faqManagement']), controllers.cms.faqManagementView);
    app.get('/admin/getFAQTable', middleware.admin.authenticate, verifyRole(['faqManagement']), controllers.cms.faqTable);
    app.get('/admin/addFAQPage', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['add']), controllers.cms.faqActionPage);
    app.get('/admin/editFAQPage/:faqId', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['edit']), controllers.cms.faqActionPage);
    app.post('/admin/faqManagement/addFAQ', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['add']), controllers.cms.addFAQ);
    app.post('/admin/faqManagement/editFAQ/:faqId', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['edit']), controllers.cms.editFAQ);
    app.post('/admin/faqManagement/deleteFAQ/:faqId', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['delete']), controllers.cms.deleteFAQ);
    app.post('/admin/faqManagement/changeFAQStatus/:faqId', middleware.admin.authenticate, verifyRole(['faqManagement']), verifyPermission(['edit']), controllers.cms.toggleFAQStatus);

    //[Settings]
    app.get('/admin/settings', middleware.admin.authenticate, controllers.settings.viewSettings)

    app.get('/admin/playersLastMatches',  controllers.fantasyPoint.playersLastMatches);
    app.get('/admin/matchPlayersMatchStartTime',  controllers.fantasyPoint.matchPlayersMatchStartTime);
    app.get('/admin/matchPlayersWithMatchType',  controllers.fantasyPoint.matchPlayersWithMatchType);
    app.get('/admin/playersLastMatchesWithMatchType',  controllers.fantasyPoint.playersLastMatchesWithMatchType);
    app.get('/admin/referralUpdate',  controllers.referral.referralUpdate);

     //[Transaction Management]
     app.get('/admin/transactionHistoryManagement', middleware.admin.authenticate, verifyRole(['transactionManagement']), controllers.transaction.transactionHistoryManagementView);
     app.get('/admin/getTransactionHistoryTable', middleware.admin.authenticate, verifyRole(['transactionManagement']), controllers.transaction.transactionHistoryTable);
     app.get('/admin/viewTransaction/:transaction_id', middleware.admin.authenticate, verifyRole(['transactionManagement']), verifyPermission(['view']), controllers.transaction.viewTransaction);
 
     //[KYC Management]
     app.get('/admin/kycRequestManagement', middleware.admin.authenticate, verifyRole(['kycManagement']), controllers.kyc.kycRequestManagementView);
     app.get('/admin/getKYCRequestTable', middleware.admin.authenticate, verifyRole(['kycManagement']), controllers.kyc.kycRequestTable);
     app.get('/admin/kycHistoryManagement', middleware.admin.authenticate, verifyRole(['kycManagement']), controllers.kyc.kycHistoryManagementView);
     app.get('/admin/getKYCHistoryTable', middleware.admin.authenticate, verifyRole(['kycManagement']), controllers.kyc.kycHistoryTable);
     app.post('/admin/kycAction/:kyc_id/:action', middleware.admin.authenticate, verifyRole(['kycManagement']), verifyPermission(['accept', 'reject']), controllers.kyc.kycAction);
     app.get('/admin/userDocumentView/:kyc_id', middleware.admin.authenticate, verifyRole(['kycManagement']), verifyPermission(['view']), controllers.kyc.viewUserDocument);
 
     //[Withdraw Management]
     app.get('/admin/withdrawRequestManagement', middleware.admin.authenticate, verifyRole(['withdrawManagement']), controllers.withdraw.withdrawRequestManagementView);
     app.get('/admin/getWithdrawRequestTable', middleware.admin.authenticate, verifyRole(['withdrawManagement']), controllers.withdraw.withdrawRequestTable);
     app.get('/admin/withdrawHistoryManagement', middleware.admin.authenticate, verifyRole(['withdrawManagement']), controllers.withdraw.withdrawHistoryManagementView);
     app.get('/admin/getWithdrawHistoryTable', middleware.admin.authenticate, verifyRole(['withdrawManagement']), controllers.withdraw.withdrawHistoryTable);
     app.post('/admin/withdrawAction/:withdraw_id/:action', middleware.admin.authenticate, verifyRole(['withdrawManagement']), verifyPermission(['accept', 'reject']), controllers.withdraw.withdrawAction);
 
     // [Users Deposit Management]
     app.get('/admin/usersDepositManagement', middleware.admin.authenticate, verifyRole(['depositwManagement']), controllers.deposit.usersDepositManagementView);
     app.get('/admin/getUsersDepositTable', middleware.admin.authenticate, verifyRole(['depositwManagement']), controllers.deposit.usersDepositTable);

     // [Wallet Management]
     app.get('/admin/walletManagement', middleware.admin.authenticate, verifyRole(['walletManagement']), controllers.wallet.walletManagementView);
     app.get('/admin/getWalletTable', middleware.admin.authenticate, verifyRole(['walletManagement']), controllers.wallet.WalletManagementTable);
     app.get('/admin/getWalletDetails/:id', middleware.admin.authenticate, verifyRole(['walletManagement']), controllers.wallet.WalletDetailsView);
     app.get('/admin/getUserTransactionDetails/:id', middleware.admin.authenticate, verifyRole(['walletManagement']), controllers.wallet.UserTransactionDetails);

     
}   