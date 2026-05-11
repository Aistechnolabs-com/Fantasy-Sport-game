const models = require("../models/index.js")();
const methods = {}

methods.userRegisteredNotification = async (data) => {
  try {
    const { username } = data;
    const ids = await models.admin.find({ $or : [{isMainAdmin : true},{ "role.permissions.userManagement.status" : "enabled" }] }).select('_id').lean();

    const documents = [];

    ids.forEach(id=>{
      documents.push({
        title : "User Registered",
        message: `${username} on user APP.`,
        reciever: {
          role : "admin",
          id : id._id
        }
      })
    })

    await models.notification.insertMany(documents,{ordered : false});

  } catch (error) {
    console.error("Error while creating userRegisteredNotification",error);
  }
}

methods.moneyDepositNotification = async (data) => {
  try {
    const { username, amount } = data;
    const ids = await models.admin.find({ isMainAdmin: true }).select('_id').lean();

    const documents = [];

    ids.forEach(id => {
      documents.push({
        title: "Money Deposit",
        message: `${username} deposited $${amount} on user app.`,
        reciever: {
          role: "admin",
          id: id._id
        }
      })
    })

    await models.notification.insertMany(documents, { ordered: false });

  } catch (error) {
    console.error("Error while creating moneyDepositNotification", error);
  }
}

methods.matchNotification = async (data) => {
  try {
    const { title, message } = data;
    const ids = await models.admin.find({ $or: [{ isMainAdmin: true }, { "role.permissions.contestManagement.status": "enabled" }] }).select('_id').lean();

    const documents = [];

    ids.forEach(id => {
      documents.push({
        title: title,
        message: message,
        reciever: {
          role: "admin",
          id: id._id
        }
      })
    })

    await models.notification.insertMany(documents, { ordered: false });

  } catch (error) {
    console.error("Error while creating userRegisteredNotification", error);
  }
}



module.exports = { ...methods };