const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const roleSchema = new Schema(
  {
    name: { 
      type: String,
      required : true
     },
    modules: {
      type: Array,
      default : []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("role", roleSchema);