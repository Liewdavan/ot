const config = require("../config/config.js");
const secretkey = config.SECRETKEY;
const jwt = require("jsonwebtoken");


const verifyToken = (req, res, next) => {
  // Get auth header value
  const bearerHeader = req.headers['authorization'];
  // Check if bearer is undefined
  if (typeof bearerHeader !== 'undefined') {
    // Split at the space
    const bearer = bearerHeader.split(' ');
    // Get token from array
    const bearerToken = bearer[1];
    // Set the token
    req.token = bearerToken;

    jwt.verify(bearerToken, secretkey, function (err, decoded) {
      if (err) {
        res.status(401).send({ status: 401, message: 'verify token fail, please verify again ' })
      }
      console.log(decoded);

      next();
    });
    // Next middleware
  } else {
    // Forbidden
    res.sendStatus(403);
  }
}

const VerifyPermission = (req,res)=>{
    let response;
    let VerifyPermission = req?.userModel?.permission;

    if(
        (url[4] == "scan" || url[5] == "scan")
    ){

    }


}

module.exports = {
  verifyToken,
  VerifyPermission
};