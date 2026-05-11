const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PlayersLastMatchesSchema = new Schema({
  teamId: { type: Number, require: true },
  teamName: { type: String, require: true },
  playerId: { type: Number, require: true, index: true },
  name: { type: String, require: true },
  matches: { type : Array , default : [] },
  matchFormat: { type: String, require: true, index: true },
},
{ timestamps: true,strict: false }
);
// const PlayersLastMatchesModel = mongoose.model("PlayersLastMatches", PlayersLastMatchesSchema);
// module.exports = PlayersLastMatchesModel.createIndexes();
module.exports = mongoose.model("PlayersLastMatches", PlayersLastMatchesSchema);
