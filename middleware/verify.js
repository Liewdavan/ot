
const express = require('express');
const config = require("../config/config.js");
const secretkey = config.SECRETKEY;
const jwt = require("jsonwebtoken");
const multer = require('multer');
const path = require("path");
const fs = require('fs');
const app = express();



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

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage: storage });

module.exports = {
  verifyToken,
  VerifyPermission,
  upload
};