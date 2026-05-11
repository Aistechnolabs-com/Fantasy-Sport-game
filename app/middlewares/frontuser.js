const jwt = require('jsonwebtoken');
const jwtPrivateKey = process.env.jwtPrivateKey;

module.exports = (model) => {

	const module = {};

  module.isvalidUsername = async (req, res, next) => {
    try {
      const { username } = req.body
      const user = await model.user.findOne({ username: username.toLowerCase().trim(), isDeleted: false })
      console.log(user)
      if(user) {
        return res.status(403).send({
          status: "error",
          message: "This username already exists!"
        })
      } else {
        next()
      }
    } catch (error) {
      return res.status(400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.isvalidEmail = async (req, res, next) => {
    try {
      const { email } = req.body
      const user = await model.user.findOne({ email: email.toLowerCase(), isDeleted: false });
      if(user) {
        return res.status(403).send({
          status: "error",
          message: "This email address already exists!"
        })
      } else {
        next()
      }
    } catch (error) {
      return res.status(400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.isvalidContact = async (req, res, next) => {
    try {
      const { dial_code, contact_no } = req.body
      const user = await model.user.findOne({_id:{$ne:req.userId}, contact_no: `${dial_code}${contact_no}`, isDeleted: false })
      if(user) {
        return res.status(403).send({
          status: "error",
          message: "This mobile number already exists!"
        })
      } else {
        next()
      }
    } catch (error) {
      return res.status(400).send({
        status: "error",
        message: "Something went wrong!"
      })
    }
  }

  module.isLoggedInUser = async (req, res, next) => {
    try {
      const authToken = req.headers.authorization?.split(' ')?.[1]
      const verifyToken = jwt.verify(authToken, jwtPrivateKey)
      if(verifyToken) {
        // const user = await model.user.findOne({ _id: verifyToken.userId });
        req.userId = verifyToken.userId
        next()
      } else {
        res.status(401).send({
          status: "error",
          message: "UNAUTH"
        })
      }
    } catch (error) {
      res.status(401).send({
        status: "error",
        message: "UNAUTH"
      })
    }
  }

  module.checkRefreshToken = async (req, res, next) => {
    try {
      const refreshToken = req.headers.refreshtoken?.split(' ')?.[1];
      const verifyToken = jwt.verify(refreshToken, jwtPrivateKey)
      if (verifyToken) {
        req.userId = verifyToken.userId;
        req.refreshToken = refreshToken;
        next()
      } else {
        res.status(401).send({
          status: "error",
          message: "UNAUTH"
        })
      }
    } catch (error) {
      res.status(401).send({
        status: "error",
        message: "UNAUTH"
      })
    }
  }

	return module

}