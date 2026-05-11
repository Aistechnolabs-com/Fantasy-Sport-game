const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const templateSchema = new Schema(
  {
    template_name: { type: String, required: true },
    contest_type: {
      type: String,
      enum : ['Single Entry','Multiple Entry'],
      default: 'Single Entry',
      required: true
    },
    template_type: {
      type: String,
      enum : ['guaranteed','non_guaranteed'],
      required: true
    },
    participate_type: {
      type: String,
      enum : ['limit','no_limit'],
      required: true
    },
    matchFormat: { 
      type: String,
      enum : ['T20','ODI','Test'],
      required: true  
    },
    contest_category: { 
      type: String,
      enum : ['Mega','Big', 'Small', 'Head 2 Head'],
    },
    teams_per_user: { type: Number,default : 1 },
    contest_size: { type: Number, required: true },
    entry_fees: { type: Number, required: true },
    no_of_winners: { type: Number, required: true },
    admin_profit: { type: Number, required: true },
    auto_prize_breakdowns: { type: Schema.Types.Mixed, required: true },
    status: { type: Boolean, default: false },
    estimated_price_pool: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, required: true }
  },
  { timestamps: true }
);

module.exports =  mongoose.model("templates", templateSchema);
