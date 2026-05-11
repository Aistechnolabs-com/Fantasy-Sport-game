const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const playerInfoSchema = new Schema({
  matchId: { type: Number, require: true, index:true },
  playerId: { type: Number, require: true, index:true },
  playerInfo: { type: mongoose.Schema.Types.Mixed },
  playerBatting: { type: mongoose.Schema.Types.Mixed },
  playerBowling: { type: mongoose.Schema.Types.Mixed },
  matchFormat: { type: String },
},
{ timestamps: true,strict: false }
);
// const playerInfoModel = mongoose.model("PlayerInfo", playerInfoSchema);
// module.exports = playerInfoModel.createIndexes();
module.exports = mongoose.model("PlayerInfo", playerInfoSchema);
