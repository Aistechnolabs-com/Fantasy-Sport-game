const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const notificationSchema = new Schema({
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  receiver : {
    role : {
      type : String,
      required: true,
      enum : ['user','admin']
    },
    id : {
      type: Schema.Types.ObjectId,
      reuired : true,
      ref: 'user' 
    }
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  markedAsRead: {
    type: Boolean,
    default: false
  },
  extraData: {
    type: Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true })

module.exports = mongoose.model("notification", notificationSchema);
