const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const roanuzAuthTokensSchema = new Schema(
  {
    token: { type: String, required: true },
    projectKey: { type: String, required: true },
    expires: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports =  mongoose.model("roanuzAuthTokens", roanuzAuthTokensSchema);
