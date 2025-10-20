const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const queries = require("./employee_qry.js");
const connected = require("../../connection/connection.js");

const {
  EMessage,
  SMessage,
  Role,
  StatusOrder,
} = require("../../service/message.js");
const {
  SendError400,
  SendCreate,
  SendSuccess,
  SendAlready,
  SendError401,
  SendError404,
  SendError500,
} = require("../../service/response.js");

const addEmployee = async (req, res) => {
  try {
    const { first_name, last_name, role_id } = req.body;
    const add_by = req.user.employee_id;

    if (!first_name || !last_name || !role_id) {
      return SendError400(
        res,
        EMessage.BadRequest + " please input all fields"
      );
    }

    connected.query(
      queries.addEmployee,
      [first_name, last_name, role_id, add_by],
      (err) => {
        if (err) return SendError400(res, err);
        return SendCreate(res, "Employee created successfully");
      }
    );
  } catch (error) {
    console.error(error);
    return SendError500(res, EMessage.Server);
  }
};

const updateEmployee = async (req, res) => {
  let { employee_id, gender_id, first_name, last_name, phone_number } =req.body;

    if (!employee_id || !first_name || !last_name || !gender_id || !phone_number) {
      return SendError400(res, EMessage.BadRequest + " please input all fields");
    }
      if (phone_number.length < 8) {
    return res.status(400).json({ status: false, message: 'Phone number must be at least 8 digits' });
  }
  phone_number = phone_number.length >= 8 ? phone_number.slice(0, 10) : `20${phone_number}`;
  console.log('Using phone_number:', phone_number);

      connected.query(queries.empId, [employee_id], (err, result) => {
      if(err) throw err;
      if(!result.length > 0){ 
        return SendError404(res, EMessage.NotFound + " employee");
       }
        connected.query(queries.checkPhoneNumbers, [phone_number, employee_id], (err, result) => {
      if(err) throw err;
      if(result.length > 0){ 
        return SendError400(res, "ເບີໂທນີ້ໄດ້ຖືກນຳໃຊ້ແລ້ວ");
       }  
      connected.query(queries.updateEmployee, [gender_id, first_name, last_name, phone_number, employee_id], (err, result) => {
      if(err) throw err;
      return SendSuccess(res, SMessage.Update + " User updated successfully");
    })
    })
    })

}
  





const updateEmployeeAddress = async (req, res) => {
  try {
    const { employee_id, village_id } = req.body;

    if (!employee_id) return SendError400(res, "employee_id is required.");
    if (!village_id) return SendError400(res, "village_id is required.");

    connected.query(
      queries.updateEmployeeAddress,
      [village_id, employee_id],
      (err, results) => {
        if (err) {
          console.error("Database error on update address:", err);
          return SendError500(res, "Database operation failed.");
        }

        if (results.affectedRows === 0) {
          return SendError404(
            res,
            "Employee not found or address is already the same."
          );
        }

        return SendSuccess(res, "User address updated successfully.");
      }
    );
  } catch (error) {
    console.error("Server error in updateEmployeeAddress:", error);
    return SendError500(res, "An internal server error occurred.");
  }
};

const dropDownOneAddress = (req, res) => {
  const { village_id } = req.body;

  if (!village_id) {
    return res.status(400).json({
      status: 400,
      message: "village_id is required",
    });
  }

  connected.query(queries.dropDownOneAddress, [village_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ status: 500, message: "Database error" });
    }

    if (!result.length) {
      return res
        .status(404)
        .json({ status: 404, message: "Address not found" });
    }

    return res.status(200).json({
      status: 200,
      message: "success",
      data: result[0],
    });
  });
};

const dropDownAllAddress = (req, res) => {
  connected.query(queries.dropDownAllAddress, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ status: 500, message: "Database error" });
    }

    if (!result.length) {
      return res
        .status(404)
        .json({ status: 404, message: "Address not found" });
    }

    return res.status(200).json({
      status: 200,
      message: "success",
      data: result,
    });
  });
};

const dropDownAllRole = (req, res) => {
  connected.query(queries.dropDownRole, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ status: 500, message: "Database error" });
    }

    if (!result.length) {
      return res.status(404).json({ status: 404, message: "Role not found" });
    }

    return res.status(200).json({
      status: 200,
      message: "success",
      data: result,
    });
  });
};

const updateEmployeeAmin = async (req, res) => {
  try {
    const { employee_id, first_name, last_name, role_id } = req.body;

    if (!employee_id) return SendError400(res, "employee_id missing");

    connected.query(
      queries.updateEmployeeAmin,
      [first_name, last_name, role_id, employee_id],
      (err) => {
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
  addEmployee,
  updateEmployee,
  updateEmployeeAmin,
  updateEmployeeAddress,
  dropDownOneAddress,
  dropDownAllAddress,
  dropDownAllRole,
  getAllEmployees,
};
