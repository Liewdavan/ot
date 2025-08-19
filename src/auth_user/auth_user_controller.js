
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./auth_user_query.js")
const connected = require("../../connection/connection.js");
const {EMessage, SMessage,Role,StatusOrder  } = require("../../service/message.js")
const {SendError400,SendCreate,SendSuccess,SendAlready,SendError401,SendError404,SendError500} = require("../../service/response.js")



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

const addEmployee = (req, res)=>{
    const {first_name, last_name, phone_number, role_id} = req.body || req.body.userId;
    if(!first_name, !last_name, !phone_number, !role_id){
       return SendError400(res, EMessage.BadRequest + " please input again")  
      }

    jwt.verify(req.token, secretkey, async (token_err, rstoken)=>{
        if(token_err){
            return SendError400(res, EMessage.Unauthorized + "Token error")
        }
        connected.query(queries.checkPhoneNumber,[phone_number], (err, results)=>{
            if(err)throw err;
            if(results.length){
                return SendAlready(res, EMessage.Already + "exit this phone number");
            }
            const add_by = rstoken.user_id || null;
            connected.query(queries.addEmployee, [first_name, last_name, phone_number, role_id,add_by],(err, results)=>{
                if(err)throw err;
                return SendCreate(res, SMessage.Insert + " Employee")
            })
        })

    }  )
}
module.exports = {
    loginUser,
    addEmployee

}