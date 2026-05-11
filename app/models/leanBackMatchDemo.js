const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const leanBackMatchDemoSchema = new Schema(
  {
    data: { type: mongoose.Schema.Types.Mixed }, // Stores any type of data
    isRead: { type: Boolean, default:false }
  },
  { timestamps: true,strict: false }
);

module.exports = mongoose.model("leanBackMatchDemo", leanBackMatchDemoSchema);
