const models = require("../models/index.js")();
const methods = {}

methods.genericNotification = async (data) => {
  try {
    const { username } = data;
    const ids = await models.admin.find({ $or: [{ isMainAdmin: true }, { "role.permissions.userManagement.status": "enabled" }] }).select('_id').lean();

    const documents = [];

    ids.forEach(id => {
      documents.push({
        title: "User Registered",
        message: `${username} on user APP.`,
        reciever: {
          role: "user",
          id: id._id
        }
      })
    })

    await models.notification.insertMany(documents, { ordered: false });

  } catch (error) {
    console.error("Error while creating userRegisteredNotification", error);
  }
}


methods.matchNotification = async (data) => {
  try {
    const { title, message, match_key, extraData = {} } = data;
    
    const ids = await models.contestParticipants.aggregate([
      { $match: { match_id: match_key } },
      { $group: { _id: "$user_id" } },
      { $project: { _id: 0, user_id: "$_id" } }
    ])

    const documents = [];

    ids.forEach(id => {
      documents.push({
        title: title,
        message: message,
        reciever: {
          role: "user",
          id: id.user_id
        },
        extraData: extraData
      })
    })

    await models.notification.insertMany(documents, { ordered: false });

  } catch (error) {
    console.error("Error while creating matchNotification for users", error);
  }
}



module.exports = { ...methods };