const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ageVerificationSchema = new Schema(
  {
    email: { type: String, default: null },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dob: { type: String, required: true },
    address: { type: String, required: true },
    zip: { type: String, required: true },
    dial_code: { type: String, required: true },
    contact_no: { type: String, required: true },
    country: { type: String, },
    verificationAttempts: { type: Number, default: 0 },
    date: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AgeVerification", ageVerificationSchema);