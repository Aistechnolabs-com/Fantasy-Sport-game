const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const iplMatchesListDataSchema = new Schema(
  {
    picks_list: { type: Schema.Types.Mixed, default: [] },
    seriesId: { type: Number, require: true, index:true },
    seriesName: { type: String, require: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model("iplMatchesListData", iplMatchesListDataSchema);
