const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const commentariesSchema = new Schema(
  {
    matchId: { type: Number, require: true, index:true },
    data: { type: mongoose.Schema.Types.Mixed, default:{} }, // Stores any type of data
    playingXI: { type: mongoose.Schema.Types.Mixed, default:[] }, // Stores any type of data
    isPlayerOfMatch: { type: Boolean, default: false }
  },
  { timestamps: true,strict: false }
);
// const commentariesModel = mongoose.model("commentaries", commentariesSchema);
// module.exports = commentariesModel.createIndexes();
module.exports = mongoose.model("commentaries", commentariesSchema);
