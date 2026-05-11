const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tournamentSchema = new Schema(
  {
    tournament_key: { type: String, required: true },
    association_key: { type: String, required: true },
    name: { type: String, required: true },
    short_name: { type: String, required: true },
    point_system: { type: String, default : '' },
    start_date: { type: Number },
    last_scheduled_match_date: { type: Number },
    formats: { type: Array, required: true },
    competition: { type: Array, required: true },
    is_date_confirmed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("tournament", tournamentSchema);
