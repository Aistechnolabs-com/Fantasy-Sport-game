const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const forgotPasswordOtpSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    email: { type: String, unique: true, required: true },
    otp: { type: String, required: true },
    expires_at: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports =  mongoose.model("forgotPasswordOtp", forgotPasswordOtpSchema);
