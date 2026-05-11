const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const genericFantasyPointsSchema = new Schema({
  data: { type: mongoose.Schema.Types.Mixed }, // Stores any type of data
});

module.exports = mongoose.model("genericFantasyPoints", genericFantasyPointsSchema);