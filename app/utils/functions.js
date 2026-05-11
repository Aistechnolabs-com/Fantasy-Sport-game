const crypto = require('node:crypto');
const cypherKey = process.env.cypherKey
const cypherIV = process.env.cypherIV

// Replace these with your own secure keys
const encryptionKey = Buffer.from(cypherKey, 'utf8');
const iv = Buffer.from(cypherIV, 'utf8');

const methods = {}
methods.encrypt = function (text) {
  const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv)
  let crypted = cipher.update(text, 'utf8', 'hex')
  crypted += cipher.final('hex');
  return crypted;
}

methods.decrypt = function (text) {
  const decipher = crypto.createDecipheriv('aes-256-cbc', encryptionKey, iv)
  let dec = decipher.update(text, 'hex', 'utf8')
  dec += decipher.final('utf8');
  return dec;
}

module.exports = { ...methods };