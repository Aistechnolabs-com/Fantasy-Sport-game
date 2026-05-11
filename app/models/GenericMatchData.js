const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const genericMatchSchema = new Schema({
  data: { type: mongoose.Schema.Types.Mixed }, // Stores any type of data
});

module.exports = mongoose.model("genericMatch", genericMatchSchema);