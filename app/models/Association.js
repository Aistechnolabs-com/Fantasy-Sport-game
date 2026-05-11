const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const associationSchema = new Schema(
  {
    association_key: { type: String, required: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    country: {type: Object},
    parent: { type: String, default : '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model("association", associationSchema);
