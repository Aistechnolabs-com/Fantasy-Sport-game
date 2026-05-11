const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const matchSchema = new Schema(
  {
    data: { type: mongoose.Schema.Types.Mixed, default:{} }, // Stores any type of data
    type: { type: String, required: true },
  },
  { timestamps: true,strict: false }
);
module.exports = mongoose.model("match", matchSchema);
