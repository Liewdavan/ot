// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./auth_user_query.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")



const register_user = async (req, res) => {
    const { first_name, employee_password } = req.body

    if (!first_name && !employee_password) {
        return res.json("no data")
    }
    const encryptPassword = await bcrypt.hash(employee_password, 10);
    connected.query(queries.register, [first_name, encryptPassword], (err, results) => {
        if (err) throw err;
        res.json("successful")
    })
};
const loginUser = (req, res) => {
    const { first_name, employee_password } = req.body;

    connected.query(queries.checkEmpByName, [first_name], async (error, results) => {
        if (error) return SendError400(res, error);

        if (results.length === 0) {
            return SendError401(res, "Invalid first_name or password");
        }

        const employee = results[0];
        const validPassword = await bcrypt.compare(employee_password, employee.employee_password);

        if (!validPassword) {
            return SendError401(res, "Invalid first_name or password");
        }

        const accessToken = jwt.sign(
            {
                employee_id: employee.employee_id,
                employee_status_id: employee.employee_status_id,
                role_id: employee.role_id,
                role: employee.role_name,
            },
            secretkey,
            { expiresIn: "1d" }
        );

        return res.json({
            resultCode: "OK",
            accessToken,
            payload: {
                employee_id: employee.employee_id,
                first_name: employee.first_name,
                last_name: employee.last_name,
                phone_number: employee.phone_number,

                village_id: employee.village_id,
                village_name: employee.village_name,

                district_id: employee.district_id,
                district_name: employee.district_name,

                province_id: employee.province_id,
                province_name: employee.province_name,

                role_id: employee.role_id,
                role_name: employee.role_name,
                employee_status_id: employee.employee_status_id,
            },
        });
    });
};


const addUser = async (req, res) => {
    try {
        const { first_name, last_name, employee_password, phone_number, role_id, village_id } = req.body;
        const add_by = req.user.employee_id;

        if (!first_name || !last_name || !employee_password || !phone_number || !role_id) {
            return SendError400(res, EMessage.BadRequest + " please input all fields");
        }

        connected.query(queries.checkPhoneNumber, [phone_number], async (err, results) => {
            if (err) return SendError400(res, err);
            if (results.length > 0) return SendAlready(res, "Phone number already exists");

            const hashedPassword = await bcrypt.hash(employee_password, 10);

            connected.query(
                queries.addUser,
                [first_name, last_name, hashedPassword, phone_number, role_id, village_id, add_by],
                (err, results) => {
                    if (err) return SendError400(res, err);
                    return SendCreate(res, "Employee created successfully");
                }
            );
        });
    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};
// ------------------ Update User ------------------
const updateUser = async (req, res) => {
    try {
        const { employee_id, first_name, last_name, phone_number, employee_password, role_id, employee_status_id } = req.body;

        if (!employee_id || !first_name || !last_name || !phone_number || !employee_password || !role_id || !employee_status_id) {
            return SendError400(res, EMessage.BadRequest + " please input all fields");
        }

        const hashedPassword = await bcrypt.hash(employee_password, 10);

        connected.query(queries.checkPhoneNumber, [phone_number], (err, results) => {
            if (err) throw err;
            if (results.length > 0) return SendAlready(res, "Phone number already exists");

            connected.query(
                queries.updateUser,
                [employee_id, first_name, last_name, phone_number, hashedPassword, role_id, employee_status_id],
                (err, results) => {
                    if (err) throw err;
                    return SendSuccess(res, SMessage.Update + " employee successfully");
                }
            );
        });
    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};

// ------------------ Delete User ------------------
const deleteUser = async (req, res) => {
    try {
        const { employee_id } = req.body;
        if (!employee_id) return SendError400(res, EMessage.BadRequest + " employee_id missing");

        connected.query(queries.checkEmpStatus, [employee_id], (err, results) => {
            if (err) throw err;
            if (!results.length) return SendError404(res, "Employee not found");
            if (results[0].employee_status_id === 1) return SendError400(res, "Cannot delete active user");

            connected.query(queries.deleteUser, [employee_id], (err, results) => {
                if (err) throw err;
                return SendSuccess(res, SMessage.Delete + " successfully");
            });
        });
    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};

// ------------------ Search User ------------------
const searchUser = (req, res) => {
    const { search_box } = req.body;
    const search_value = `%${search_box}%`;

    connected.query(
        queries.searchUser,
        [search_value, search_value, search_value, search_value, search_value],
        (err, results) => {
            if (err) throw err;
            if (!results.length) return res.json({ resultCode: "search error" });
            return res.json(results);
        }
    );
};

// ------------------ Get All Users ------------------
const getAllUser = (req, res) => {
    connected.query(queries.getAllUser, (err, result) => {
        if (err) throw err;
        if (!result.length) return SendError404(res, "No users found");
        return SendSuccess(res, result);
    });
};

// ------------------ Get One User ------------------
const getOneUser = (req, res) => {
    const { employee_id } = req.body;
    if (!employee_id) return SendError400(res, "employee_id missing");

    connected.query(queries.getOneUser, [employee_id], (err, result) => {
        if (err) throw err;
        if (!result.length) return SendError404(res, "Employee not found");
        return SendSuccess(res, result[0]);
    });
};

// ------------------ Upload Image ------------------
const upload_image = (req, res) => {
    const employee_id = req.user.employee_id;
    const file = req.file;
    if (!file) return SendError400(res, "Please upload image first");

    connected.query(queries.upload_image, [file.filename, employee_id], (err, result) => {
        if (err) return SendError500(res, err);
        if (!result.affectedRows) return SendError400(res, "Cannot update image");
        return res.json({
            resultCode: "success",
            imagePath: `http://localhost:7878/profile/${file.filename}`
        });
    });
};

const deleteUsers = async (req, res) => {
    try {
        const { employee_id, employee_password } = req.body;

        if (!employee_id || !employee_password) {
            return SendError400(res, EMessage.BadRequest + " employee_id or password missing");
        }
        connected.query(queries.getSuperAdminPassword, async (err, results) => {
            if (err) throw err;
            if (!results.length) {
                return SendError401(res, "Super admin not found");
            }
            const superAdmin = results[0];
            const isMatch = await bcrypt.compare(employee_password, superAdmin.employee_password);

            if (!isMatch) {
                return SendError401(res, "Invalid super admin password");
            }
            connected.query(queries.checkEmpStatus, [employee_id], (err, empResults) => {
                if (err) throw err;
                if (!empResults.length) {
                    return SendError404(res, "Employee not found");
                }
                if (empResults[0].employee_status_id === 1) {
                    return SendError400(res, "Cannot delete active user");
                }
                connected.query(queries.deleteUser, [employee_id], (err) => {
                    if (err) throw err;
                    return SendSuccess(res, SMessage.Delete + " successfully");
                });
            });
        });

    } catch (error) {
        console.error(error);
        return SendError500(res, EMessage.Server);
    }
};






module.exports = {
    loginUser,
    addUser,
    register_user,
    updateUser,
    searchUser,
    getAllUser,
    getOneUser,
    upload_image,
    deleteUsers

}