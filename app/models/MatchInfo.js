const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const matchInfoSchema = new Schema(
  {
    matchId: { type: Number, require: true, index:true },
    data: { type: mongoose.Schema.Types.Mixed, default:{} }, // Stores any type of data
  },
  { timestamps: true,strict: false }
);
// const matchInfoModel = mongoose.model("matchInfo", matchInfoSchema);
// module.exports = matchInfoModel.createIndexes();
module.exports = mongoose.model("matchInfo", matchInfoSchema);
