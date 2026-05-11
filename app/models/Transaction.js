const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const transactionSchema = new Schema(
  {
    status: {
      type: String,
      enum: ['Pending', 'In-Process', 'Successful', 'Failed'],
      default: 'Pending'
    },
    transaction_id: {
      type: String,
      required: true,
      unique: true
    },
    user_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'user'
    },
    amount: {
      type: Number,
      required: true
    },
    paymentType: { type: String, required: false },
    // paymentMode: { type: String, required: false },
    isDeleted: { type: Boolean, default: false },
    action: {
      type: String,
      enum: ["Debit", "Credit", "Deposit", "Withdraw", "Manual Withdraw"],
      required: true
    },
    // payment_source : {
    //   type : String,
    //   enum : ["Manual","PayPal","Stripe","Card","Net Banking","Venmo","Wallet","System"],
    //   required : true
    // },
    // payment_category : {
    //   type: String,
    //   enum: ["Deposit","Withdraw","Entry Fee","Manual Withdraw","Refund","Winning"],
    //   required: true
    // },
    // manual_withdraw_id : {
    //   type : Schema.Types.ObjectId,
    //   ref: "withdraw"
    // },
    contest_id: {
      type: Schema.Types.ObjectId,
      ref: "contest",
      required: false
    },
    // contest_entry: {
    //   type: Schema.Types.ObjectId,
    //   ref: "contestParticipant"
    // },
    // match_key:{
    //   type: String
    // },
    // match_name: {
    //   type: String
    // },
    // coupon_meta:{
    //   type : Schema.Types.Mixed,
    //   default : {}
    // },
    // transaction_reference : {
    //   type : Array,
    //   drafult : [],
    //   ref : "transaction"
    // },
    message: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("transaction", transactionSchema);