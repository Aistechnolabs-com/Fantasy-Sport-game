const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const contestSchema = new Schema(
  {
    contest_name: { type: String, required: true },
    contest_type: {
      type: String,
      enum : ['Single Entry','Multiple Entry'],
      default: 'Single Entry'
    },
    template_type: {
      type: String,
      enum : ['guaranteed','non_guaranteed'],
      default: 'guaranteed',
      required: true
    },
    participate_type: {
      type: String,
      enum : ['limit','no_limit'],
      default: 'no_limit',
      required: true
    },
    matchFormat: { 
      type: String,
      enum : ['T20','ODI','Test'],
      default: '',
      required: true  
    },
    templateId: { 
      type: Schema.Types.ObjectId, required: true 
    },
    contest_category: { 
      type: String,
      enum : ['Mega','Big', 'Small', 'Head 2 Head'],
    },
    match_details: { type: mongoose.Schema.Types.Mixed },
    matchId: { type: Number, required: true, index:true },
    teams_per_user: { type: Number,default : 1 },
    contest_size: { type: Number, required: true },
    entry_fees: { type: Number, required: true },
    no_of_winners: { type: Number, required: true },
    admin_profit: { type: Number, required: true },
    auto_prize_breakdowns: { type: Schema.Types.Mixed, required: true },
    contest_status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Finished','Refund'],
      default: 'Upcoming',
      index:true
    },
    active_status: { type: Boolean, default: false },
    joinCount : { type : Number , default : 0},
    minimumEntry: { type: Number, default: 0 },
    estimated_price_pool: { type: Number, default: 0 },
    current_pool: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    isRefunded: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, required: true }
  },
  { timestamps: true }
);

// Pre-save hook to encrypt the password before saving
// contestSchema.pre("save", async function (next) {
//   if (this.isModified('contest_size')) {
//     this.estimated_price_pool = this.contest_size * this.entry_fees;
//   }
//   return next();
// });
// const contestModel = mongoose.model("contest", contestSchema);
// module.exports = contestModel.createIndexes();
module.exports =  mongoose.model("contest", contestSchema);
