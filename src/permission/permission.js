const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const connected = require("../../connection/connection.js");
const { connect } = require("../../router/auth_user.js");


const getAllPermission = async (req, res) => {

    const getAllPermission = `SELECT * FROM tbl_permission_role `

connected.query(getAllPermission, (err, results) => {
    if (err) return SendError400(res, err);
    return res.json({ success: true, data: results });
})
}

module.exports = {
    getAllPermission
}