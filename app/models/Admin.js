const mongoose = require("mongoose");
const { encrypt, decrypt } = require('./../utils/functions.js');
const Schema = mongoose.Schema;

const adminSchema = new Schema(
  {
    name: { type: String },
    sessionId: { type: String },
    email: { type: String, unique: true, required: true },
    password: { type: String },
    contact_no: { type: Number },
    profile: { type: String, default: '/uploads/user.jpeg' },
    role: { type: Schema.Types.Mixed, default: {} },
    status: { type: String },
    isMainAdmin: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Custom method to decrypt the password
adminSchema.methods.decryptPassword = function () {
  return decrypt(this.password);
};

// Pre-save hook to encrypt the password before saving
adminSchema.pre("save", async function (next) {
  if (this.isModified('password')) {
    this.password = encrypt(this.password);
  }
  return next();
});

// Middleware function for updateOne
adminSchema.pre("updateOne", async function (next) {
  const update = this.getUpdate();
  if (update.$set && update.$set.password) {
    update.$set.password = encrypt(update.$set.password);
  }
  next();
});

module.exports =  mongoose.model("admin", adminSchema);
