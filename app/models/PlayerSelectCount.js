const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PlayerSelectCountSchema = new Schema({
  matchId: { type: Number, require: true, index:true },
  players: { type: mongoose.Schema.Types.Mixed, default:{} }, // Stores any type of data
},
{ timestamps: true,strict: false }
);
// const PlayerSelectCountModel = mongoose.model("PlayersLastMatches", PlayerSelectCountSchema);
// module.exports = PlayerSelectCountModel.createIndexes();
module.exports = mongoose.model("PlayerSelectCount", PlayerSelectCountSchema);
