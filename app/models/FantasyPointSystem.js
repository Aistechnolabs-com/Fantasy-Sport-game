const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const fantasyPointSchema = new Schema({
  point_system :{
    type: mongoose.Schema.Types.Mixed,
    default: []
  },
  format: {
    type: String,
    enum: ["ODI", "T20", "Test Match"],
    required: true
  },
}, { versionKey: false });

module.exports = mongoose.model("fantasy_point_system", fantasyPointSchema);

// {
//   type: String,
//     enum : ["Batting", "Bowling", "Fielding", "Economy", "Strike Rate"],
//     required: true
// }