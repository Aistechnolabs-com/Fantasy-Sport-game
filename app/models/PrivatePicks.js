const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const privatePicksSchema = new Schema(
  {
    monkeyPicks_name: { type: String, required: true },
    monkeyPicks_type: {
      type: String,
      enum : ['guaranteed','non_guaranteed'],
      required: true
    },
    participate_type: {
      type: String,
      enum : ['limit','no_limit'],
      required: true
    },
    per_user_entries_type: {
      type: String,
      enum : ['no','yes'],
      default: 'no',
      required: true
    },
    teams_per_user: { type: Number,default : 1 },
    contest_size: { type: Number, required: false },
    fee_type: { type: String, enum : ['no','yes'], default: 'no', required: true },
    entry_fees: { type: Number, required: false, default: 0 },
    no_of_winners: { type: Number, required: true },
    user_id: { type: Schema.Types.ObjectId, ref: "user", required: true, index:true },
    monkeyPicks_id: { type: Schema.Types.ObjectId, ref: "monkeyPicks", required: true, index:true },
    password: { type: String, required: false },
    joinCount : { type : Number , default : 0},
    current_pool: { type: Number, default: 0 },
    admin_profit: { type: Number, required: false, default: 0 },
    auto_prize_breakdowns: { type: Schema.Types.Mixed, required: true },
    status: { type: Boolean, default: false },
    estimated_price_pool: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports =  mongoose.model("privatePicks", privatePicksSchema);
