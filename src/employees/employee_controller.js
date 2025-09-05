
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./employee_qry.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")

const addEmployee = async (req, res) => {
    try {
        const { first_name, last_name, role_id } = req.body;
        const add_by = req.user.employee_id;

        if (!first_name || !last_name || !role_id) {
            return SendError400(res, EMessage.BadRequest + " please input all fields");
        }
        connected.query(
            queries.addEmployee,
            [first_name, last_name, role_id, add_by],
            (err, results) => {
                if (err) return SendError400(res, err);
                return SendCreate(res, "Employee created successfully");
            }
        );
    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};
const updateProfile = async (req, res) => {
    const {
        employee_id,
        gender_id,
        first_name,
        last_name,
        phone_number,
        role_id,
    } = req.body;
    try {

        if (!employee_id) return SendError400(res, "employee_id missing");

        connected.query(
            queries.updateEmployee, [
            gender_id,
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
const updateEmployeeAddress = async (req, res) => {
    try {
        const {
            employee_id,
            village_id
        } = req.body;

        if (!employee_id) return SendError400(res, "employee_id missing");

        connected.query(
            queries.updateEmployeeAddress
            , [
                village_id,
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
const dropDownOneAddress = (req, res) => {
    const { village_id } = req.body;

    if (!village_id) {
        return res.status(400).json({
            status: 400,
            message: "village_id is required"
        });
    }
    connected.query(queries.dropDownOneAddress, [village_id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                status: 500,
                message: "Database error"
            });
        }

        if (!result.length) {
            return res.status(404).json({
                status: 404,
                message: "Address not found"
            });
        }

        const row = result[0];
        return res.status(200).json({
            status: 200,
            message: "success",
            data: result[0]
        });
    });
};
const dropDownAllAddress = (req, res) => {
    // const { village_id } = req.body;

    connected.query(queries.dropDownAllAddress, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                status: 500,
                message: "Database error"
            });
        }

        if (!result.length) {
            return res.status(404).json({
                status: 404,
                message: "Address not found"
            });
        }

        const row = result[0];
        return res.status(200).json({
            status: 200,
            message: "success",
            data: result


        });
    });
};
const dropDownAllRole = (req, res) => {
    // const { village_id } = req.body;

    connected.query(queries.dropDownRole, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                status: 500,
                message: "Database error"
            });
        }

        if (!result.length) {
            return res.status(404).json({
                status: 404,
                message: "Address not found"
            });
        }

        const row = result[0];
        return res.status(200).json({
            status: 200,
            message: "success",
            data: result


        });
    });
};
const updateEmployeeAmin = async (req, res) => {
    try {
        const {
            employee_id,
            first_name,
            last_name,
            role_id,
        } = req.body;

        if (!employee_id) return SendError400(res, "employee_id missing");

        connected.query(
            queries.updateEmployeeAmin
            , [
                first_name,
                last_name,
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
const getAllEmployees = (req, res) => {
    connected.query(queries.getAllEmployees, (err, result) => {
        if (err) throw err;
        if (!result.length) return SendError404(res, "No users found");
        return SendSuccess(res, result);
    });
};


module.exports = {
    updateProfile,
    updateEmployeeAmin,
    updateEmployeeAddress,
    dropDownOneAddress,
    dropDownAllAddress,
    dropDownAllRole,
    addEmployee,
    getAllEmployees
}