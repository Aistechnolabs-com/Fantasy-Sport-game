const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CmsSchema = new Schema(
  {
    title: {
      type: String,
      required: true
    },
    content: {
      type: String,
      default: ''
    }
  },
  { timestamps: true , versionKey : false}
);

module.exports = mongoose.model("cms", CmsSchema);
