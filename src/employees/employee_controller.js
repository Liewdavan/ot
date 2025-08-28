
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./employee_qry.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")


const updateEmployee = async (req, res) => {
    try {
        const {
            employee_id,
            first_name,
            last_name,
            phone_number,
            role_id,
        } = req.body;

        if (!employee_id) return SendError400(res, "employee_id missing");

        connected.query(
            queries.updateEmployee
            [
                first_name,
                last_name,
                phone_number,
                role_id,
                employee_id
            ],
            (err, results) => {
                if (err) throw err;
                return SendSuccess(res, "User updated successfully");
            }
        );

    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};

module.exports={
    updateEmployee
}