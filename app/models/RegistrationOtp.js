const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const registrationOtpSchema = new Schema(
  {
    dial_code: { type: String, required: true },
    contact_no: { type: String, required: true },
    otp: { type: String, required: true },
    expires_at: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports =  mongoose.model("registrationOtp", registrationOtpSchema);
