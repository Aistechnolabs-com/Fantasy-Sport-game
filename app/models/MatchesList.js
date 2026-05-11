const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const matchesListSchema = new Schema(
  {
    matchType: { type: String, required: true },
    matchId: { type: Number, require: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} }, // Stores any type of data
    matchFormat: { type: String, required: true },
    type: { type: String, required: true },
  },
  { timestamps: true, strict: false }
);
// const matchesListModel = mongoose.model("matchesList", matchesListSchema);
// module.exports = matchesListModel.createIndexes();
// In matchesList model or a migration script
matchesListSchema.index({ matchFormat: 1, type: 1, "data.matchInfo.seriesName": 1 });
module.exports = mongoose.model("matchesList", matchesListSchema);
