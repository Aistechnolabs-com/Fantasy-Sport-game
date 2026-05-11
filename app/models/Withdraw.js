const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const withdrawSchema = new Schema(
  {
    withdraw_status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected','Completed'],
      default: 'Pending'
    },
    user_id: {
      type: Schema.Types.ObjectId,
      reuired: true,
      ref: 'user'
    },
    amount: {
      type: Number,
      required: true
    },
    paypalEmailId: {
      type: String,
      default: ''
    },
    payout_batch_id: {
      type: String,
      default: ''
    },
    transaction_id:{
      type: String,
      default: ''
    },
    // actionBy: {
    //   type: Schema.Types.ObjectId,
    //   reuired: true,
    //   ref: 'admin'
    // },
  },
  { timestamps: true }
);

module.exports = mongoose.model("withdraw", withdrawSchema);