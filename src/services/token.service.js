const { v4: uuidv4 } = require('uuid');

function tokenExpiryDate() {
  const hours = Number(process.env.TOKEN_EXPIRY_HOURS || 48);
  const d = new Date();
  d.setHours(d.getHours() + hours);
  return d;
}

function newToken() {
  return uuidv4();
}

module.exports = { newToken, tokenExpiryDate };
