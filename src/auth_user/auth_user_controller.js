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

    if (!first_name, !employee_password) {
        return res.json("no data")
    }
    const encryptPassword = await bcrypt.hash(employee_password, 10);
    connected.query(queries.register, [first_name, encryptPassword], (err, results) => {
        if (err) throw err;
        res.json("successful")
    })
};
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
                { employee_id: employee.employee_id, employee_status_id: employee.employee_status_id, role_id: employee.role_id, role: employee.role_name },
                secretkey,
                { expiresIn: "1d" } // remove space in "1 d"
            );
            const payload = {
                phone_number: employee.phone_number,
                employee_status: employee.employee_status_id,
                role_id: employee.role_id,
                role_name: employee.role_name,
                depart_name: employee.depart_name,
            }
            return res.json({
                resultCode: "OK",
                payload,
                accessToken,
            });
        })

    } catch (error) {
        // console.error("Error in loginUser:", error);
        return res.status(500).json({ message: "Internal server error" });
    }

};
const addEmployee = async (req, res) => {
    const { first_name, last_name, phone_number, employee_password, role_id } = req.body;


    if (!first_name || !last_name || !phone_number || !role_id) {
        return SendError400(res, EMessage.BadRequest + " please input again");
    }

    try {
        // Verify JWT token
        const rstoken = jwt.verify(req.token, secretkey);
        const add_by = rstoken.employee_id || null;
        // Check if phone number already exists
        connected.query(queries.checkPhoneNumber, [phone_number], async (err, results) => {
            if (err) throw err;

            if (results.length > 0) {
                return SendAlready(res, EMessage.Already + " this phone number exists");
            }

            // Encrypt password
            const encryptPassword = await bcrypt.hash(employee_password || secretkey, 10);

            // Add employee
            connected.query(
                queries.addEmployee,
                [first_name, last_name, phone_number, encryptPassword, role_id, add_by],
                (err, results) => {
                    if (err) throw err;
                    return SendCreate(res, SMessage.Insert + " Employee successful");
                }
            );
        });

    } catch (error) {
        // console.error(error);
        if (error.name === 'JsonWebTokenError') {
            return SendError400(res, EMessage.Unauthorized + " Token error");
        }
        return SendError400(res, EMessage.ServerError + " Please try again");
    }
};
const updateUser = async (req, res) => {
    const { employee_id, first_name, last_name, phone_number, employee_password, role_id, employee_status_id } = req.body;

    if (!employee_id || !first_name || !last_name || !phone_number || !employee_password || !role_id || !employee_status_id) {
        return SendError400(res, EMessage.BadRequest + " please input again");
    }

    jwt.verify(req.token, secretkey, async (token_err, rstoken) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }

        try {

            const encryptPassword = await bcrypt.hash(employee_password, 10);


            connected.query(queries.checkPhoneNumber, [phone_number], (err, results) => {
                if (err) throw err;
                if (results.length > 0) {
                    return SendAlready(res, EMessage.Already + " this phone number exists");
                }
                connected.query(queries.updateUser, [
                    employee_id,
                    first_name,
                    last_name,
                    phone_number,
                    encryptPassword,
                    role_id,
                    employee_status_id
                ],
                    (err, results) => {
                        if (err) throw err;
                        return SendSuccess(res, SMessage.Update + " employee successful");
                    }
                );
            }
            );
        } catch (error) {
            // console.error(error);
            return SendError400(res, EMessage.ServerError + " Please try again");
        }
    });
};
const deleteUser = async (req, res) => {
    const { employee_id } = req.body;
    jwt.verify(req.token, secretkey, (token_err, rstoken) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }
        connected.query(queries.checkEmpStatus, [employee_id], (err, results) => {
            if (err) throw err;

            if (results.length === 0) {
                return SendError404(res, EMessage.NotFound + " this employee");
            }
            if (results[0].employee_status_id === 1) {
                return SendError400(res, EMessage.DeleteError + " this user is active");
            }
            connected.query(queries.deleteUser, [employee_id], (err, results) => {
                if (err) throw err;

                if (results.affectedRows === 0) {
                    return SendError404(res, EMessage.NotFound + " this employee");
                }
                return SendSuccess(res, SMessage.Delete + " successfully");
            });
        });
    });
};
const searchUser = (req, res) => {
    const { search_box } = req.body;

    const search_value = "%" + search_box + "%";

    jwt.verify(req.token, secretkey, (token_error, rstoken) => {
        if (token_error) {
            res.json({ resultCode: "token error" });
        } else {
            connected.query(
                queries.searchUser,
                [search_value, search_value, search_value, search_value, search_value],
                (error, results) => {
                    if (error) throw error;
                    if (results.length) {
                        res.json(results);
                    } else {
                        res.json({ resultCode: "search error" });
                    }
                }
            );
        }
    });
};
const getAllUser = (req, res) => {
    jwt.verify(req.token, secretkey, (token_err, result) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error")
        }
        connected.query(queries.getAllUser, (err, result) => {
            if (err) throw err
            if (!result.length) {
                return SendError404(res, EMessage.NotFound + "users")
            }
            return SendSuccess(res, result)
        })
    })
}
const getOneUser = async (req, res) => {
    const { employee_id } = req.body;
    if (!employee_id) {
        return SendError400(res, EMessage.BadRequest + " no employee_id")
    }
    jwt.verify(req.token, secretkey, (token_err, rstoken) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + "token error")
        }
        connected.query(queries.getOneUser, [employee_id], (err, result) => {
            if (err) throw err;
            if (!result.length) {
                return SendError404(res, EMessage.NotFound + " this user ")
            }
            return SendSuccess(res, result[0])
        })

    })
}

// const upload_image = (req, res) => {
//     const employee_id = req.body.employee_id || req.body.userId;
//     const file = req.file;

//     if (!file) {
//         return res.status(400).json({ resultCode: "please upload image first" });
//     }

//     jwt.verify(req.token, secretkey, (token_err, rstoken) => {
//         if (token_err) {
//             return res.status(403).json({ resultCode: "Token invalid or expired" });
//         }

//         connected.query(queries.checkEmpStatus, [employee_id], (err, results) => {
//             if (err) {
//                 console.error(err);
//                 return res.status(500).json({ resultCode: "Database error" });
//             }

//             if (!results.length) {
//                 return res.status(400).json({ msg: "Missing or invalid employee_id" });
//             }
//             connected.query(queries.upload_image, [file.filename, employee_id], (err, result) => {
//                 if (err) {
//                     console.error(err);
//                     return res.status(500).json({ resultCode: "internal server error" });
//                 }

//                 if (!result.affectedRows) {
//                     return res.json({ resultCode: "cannot update stage 2" });
//                 }

//                 return res.json({
//                     resultCode: "success",
//                     imagePath: `http://localhost:7878/profile/${file.filename}`
//                 });
//             });
//         });
//     });
// };
const upload_image = async (req, res)=>{
        const employee_id = req.body.employee_id || req.body.userId;
    const file = req.file;
        if (!file) {
        return res.status(400).json({ resultCode: "please upload image first" });
    }
        jwt.verify(req.token, secretkey, (token_err, rstoken) => {
        if (token_err) {
            return res.status(403).json({ resultCode: "Token invalid or expired" });
        }

        connected.query(queries.upload_image,[file.filename, employee_id], (err, result)=>{
                            if (err) {
                    console.error(err);
                    return res.status(500).json({ resultCode: "internal server error" });
                }

                if (!result.affectedRows) {
                    return res.json({ resultCode: "cannot update stage 2" });
                }

                return res.json({
                    resultCode: "success",
                    imagePath: `http://localhost:7878/profile/${file.filename}`
                });
        })
    
    })
    
}





module.exports = {
    loginUser,
    addEmployee,
    register_user,
    updateUser,
    deleteUser,
    searchUser,
    getAllUser,
    getOneUser,
    upload_image

}