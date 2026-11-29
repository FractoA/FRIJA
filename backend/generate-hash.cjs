const bcrypt = require("bcryptjs");

bcrypt.hash(process.env.FRIJA_TEMP_PASSWORD, 12)
  .then(hash => console.log(hash))
  .catch(error => console.error(error));
