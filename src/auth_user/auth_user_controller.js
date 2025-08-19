
const { secretKey } = require("../../config/config.js");
const secretkey = secretKey;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./auth_user_query.js")
const connected = require("../../connection/connection.js");
const { Result } = require("express-validator");



// login user

const loginUser = async (req, res) => {
    const { first_name, employee_password } = req.body;
    if (!first_name || !employee_password) {
        return res.status(400).json({ message: "Please fill all fields" });
    }
    try {

        connected.query(queries.checkEmpByName, [first_name], async (err, results) => {
            if (err) throw err;
            if (!results.length) {
                return res.status(404).json({ message: "Your UserName not found" });
            }
            const employee = results[0];
            if (employee.employee_status_id !== 1) {
                return respond.status(500).json({ resultCode: "user inactive" });
            }
            const isMatch = await bcrypt.compare(employee_password, employee.employee_password);
            if (!isMatch) {
                return res.status(401).json({ message: "Invalid password" });
            }
            const accessToken = jwt.sign(
                { employee_code: employee.employee_code, employee_status_id: employee.employee_status_id, role_id: employee.role_id, role: employee.role_name },
                secretkey,
                { expiresIn: "1d" } // remove space in "1 d"
            );
            const payload = {
                phone_number: user.phone_number,
                user_status: user.user_status_id,
                role_id: user.role_id,
                role_name: user.role_name,
                depart_name: user.depart_name,
            }
            return respond.json({
                resultCode: "OK",
                payload,
                accessToken,
            });
        })

    } catch (error) {
        console.error("Error in loginUser:", error);
        return res.status(500).json({ message: "Internal server error" });
    }

}





module.exports = {
    loginUser

}