const mongoose = require("mongoose");
const { encrypt, decrypt } = require("./../utils/functions.js");
const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    username: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    password_changed_at: { type: Date, default: Date.now },
    dial_code: { type: String, required: true },
    contact_no: { type: String, required: true },
    country: { type: String, required: true },
    profile_image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
    type: { type: String, default: "App user" },
    contact_verified: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    wallet: { type: Number, default: 0 },
    winnings: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    token: { type: String, default: "" },
    refreshToken: { type: String, default: "" },
    isLoggedIn: { type: Boolean, default: false },
    referId: { type: Schema.Types.ObjectId, ref: "refercode" },
    referredBy: { type: Schema.Types.ObjectId, ref: "user" },
    notificationEnabled: { type: Boolean, default: false },
    promotionEnabled: { type: Boolean, default: false },
    isKYC: { type: Boolean, default: false },
    paypalEmailId: { type: String, default: "" },
    fcmToken: { type: String, default: "" },
    isReferred: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Custom method to decrypt the password
userSchema.methods.decryptPassword = function () {
  return decrypt(this.password);
};

// Pre-save hook to encrypt the password before saving
userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = encrypt(this.password);
  }
  return next();
});

// Middleware function for updateOne
userSchema.pre("updateOne", async function (next) {
  const update = this.getUpdate();
  if (update.$set && update.$set.password) {
    update.$set.password = encrypt(update.$set.password);
  }
  next();
});
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
module.exports = mongoose.model("user", userSchema);
