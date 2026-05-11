const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const kycSchema = new Schema(
  {
    kyc_status : {
      type : String,
      enum : ['Pending','Approved','Rejected'],
      default : 'Pending'
    },
    user_id : {
      type : Schema.Types.ObjectId,
      reuired : true,
      ref: 'user'
    },
    document_type: {
      type: String,
      required: true
    },
    document : {
      type : String,
      required : true
    },
    actionBy: {
      type: Schema.Types.ObjectId,
      reuired: true,
      ref: 'admin'
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("kyc_document", kycSchema);