const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const referCodeSchema = new Schema(
  {
    earnings : { type : Array , default : [] },
    code: {
      type: String,
      unique : true,
      required: true
    },
    userId: { type: Schema.Types.ObjectId, ref: "user" },
    username: { type: String, required: true },
    email: { type: String, required: true },
    total_earnings: { type: Number, default: 0 },
    referral_count: { type: Number, default: 0 },
    referral_code: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model("refercode", referCodeSchema);
