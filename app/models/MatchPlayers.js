const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const matchPlayersSchema = new Schema({
  matchId: { type: Number, require: true, index: true },
  teams: { type: mongoose.Schema.Types.Mixed },
  type: { type: String, require: true },
  matchFormat: { type: String, require: true },
  matchType: { type: String, require: true },
  seriesId: { type: Number, require: true },
  seriesName: { type: String, require: true },
  isPlayingXI: { type: Boolean, require:true},
  isfaceImage: { type: Boolean, default: false, require:true},
  isToss: { type: Boolean, default: false, require:true },
  isCredit: { type: Boolean, default:false, require:true},
  matchStartTimestamp: { type: Schema.Types.BigInt},
},
{ timestamps: true,strict: false }
);
// const matchPlayersModel = mongoose.model("MatchPlayers", matchPlayersSchema);
// module.exports = matchPlayersModel.createIndexes();
module.exports = mongoose.model("MatchPlayers", matchPlayersSchema);
