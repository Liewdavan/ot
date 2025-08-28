
const express = require('express');
const config = require("../config/config.js");
const secretkey = config.SECRETKEY;
const jwt = require("jsonwebtoken");
const multer = require('multer');
const path = require("path");
const fs = require('fs');
const app = express();
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../service/response.js")

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).json({ success: false, message: "❌ No token provided" });
  }

  const token = authHeader.split(" ")[1]; // Bearer <token>
  if (!token) {
    return res.status(401).json({ success: false, message: "❌ Token missing" });
  }

  jwt.verify(token, secretkey, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, message: "❌ Invalid token" });
    }
    req.user = decoded; // ✅ ข้อมูล user จาก token
    next();
  });
};


// ✅ Verify Permission Middleware (Debug Ready)
const VerifyPermission = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRole = req.user.role;
    console.log("User role:", userRole, "Allowed roles:", allowedRoles);

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    next();
  };
};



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