// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./auth_user_query.js");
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

const register_user = async (req, res) => {
  const { first_name, last_name, phone_number, role_id, employee_password } =
    req.body;

  if (!first_name && !employee_password && !phone_number) {
    return res.json("no data");
  }
  connected.query(
    queries.phone_user,
    [phone_number],
    async (err, results) => {
      if (err) throw err;
      if (results.length > 0) return SendError400(res, EMessage.Already +  " exit phone number already")  ;
      const encryptPassword = await bcrypt.hash(employee_password, 10);
      connected.query(
        queries.register,
        [first_name, last_name, phone_number, role_id, encryptPassword],
        (err, results) => {
          if (err) throw err;
         return SendCreate(res, SMessage.Insert + " successful");
        }
      );
    }
  );
};



const loginUser = (req, res) => {
  const { phone_number, employee_password } = req.body;
  if (!phone_number || !employee_password) {
    return SendError400(res, EMessage.BadRequest + " please input all fields");
  }

  connected.query(
    queries.phone_user,
    [phone_number],
    async (error, results) => {
      if (error) return SendError400(res, error);

      if (results.length === 0) {
        return SendError401(res, "Invalid phone_number or password");
      }

      const employee = results[0];
      const validPassword = await bcrypt.compare(
        employee_password,
        employee.employee_password
      );

      if (!validPassword) {
        return SendError401(res, "Invalid phone_number or password");
      }

      const permissions = results
        .filter((r) => r.permission_id)
        .map((r) => ({
          permission_id: r.permission_id,
          permissions_name: r.permission_name,
          status: r.status,
        }));

      const accessToken = jwt.sign(
        {
          employee_id: employee.employee_id,
          employee_status_id: employee.employee_status_id,
          role_id: employee.role_id,
          role: employee.role_name,
          permissions: permissions.map((p) => p.name),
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
        permissions,
      });
    }
  );
};

const addUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      gender_id,
      employee_password,
      phone_number,
      role_id,
      village_id,
    } = req.body;
    const add_by = req.user.employee_id;

    if (
      !first_name ||
      !last_name ||
      !gender_id ||
      !employee_password ||
      !phone_number ||
      !role_id ||
      !village_id
    ) {
      return SendError400(
        res,
        EMessage.BadRequest + " please input all fields"
      );
    }

    connected.query(
      queries.checkPhoneNumberAdd,
      [phone_number],
      async (err, results) => {
        if (err) return SendError400(res, err);
        if (results.length > 0)
          return SendAlready(res, "Phone number already exists");

        const hashedPassword = await bcrypt.hash(employee_password, 10);

        connected.query(
          queries.addUser,
          [
            first_name,
            last_name,
            gender_id,
            hashedPassword,
            phone_number,
            role_id,
            village_id,
            add_by,
          ],
          (err, results) => {
            if (err) return SendError400(res, err);
            return SendCreate(res, "Employee created successfully");
          }
        );
      }
    );
  } catch (error) {
    console.error(error);
    return SendError500(res, EMessage.Server);
  }
};
// ------------------ Update User ------------------
const updateUser = async (req, res) => {
  try {
    const {
      employee_id,
      first_name,
      last_name,
      gender_id,
      phone_number,
      role_id,
      employee_status_id,
      village_id,
    } = req.body;

    if (
      !employee_id ||
      !first_name ||
      !last_name ||
      !gender_id ||
      !phone_number ||
      !role_id ||
      !employee_status_id ||
      !village_id
    ) {
      return SendError400(res, EMessage.BadRequest + " please input all fields");
    }

    connected.query(queries.checkPhoneNumber, [phone_number, employee_id], (err, results) => {
      if (err) {
        console.error("checkPhoneNumber error:", err);
        return SendError500(res, EMessage.Server);
      }

      if (results.length > 0) {
        return SendAlready(res, "Phone number already used by another employee");
      }

      connected.query(
        queries.updateUser,
        [
          employee_id,
          first_name,
          last_name,
          gender_id,
          phone_number,
          role_id,
          employee_status_id,
          village_id,
        ],
        (spErr) => {
          if (spErr) {
            console.warn("SP error, fallback to direct UPDATE:", spErr?.code || spErr);

            connected.query(
              queries.updateUserDirect,
              [
                first_name,
                last_name,
                gender_id,
                phone_number,
                role_id,
                employee_status_id,
                village_id,
                employee_id,
              ],
              (upErr) => {
                if (upErr) {
                  console.error("Direct UPDATE error:", upErr);
                  return SendError500(res, EMessage.Server);
                }
                return SendSuccess(res, SMessage.Update + " employee successfully");
              }
            );
            return;
          }

          return SendSuccess(res, SMessage.Update + " employee successfully");
        }
      );
    });
  } catch (error) {
    console.error("updateUser try/catch error:", error);
    return SendError500(res, EMessage.Server);
  }
};



// ------------------ Delete User ------------------
const updateUserPassword = async (req, res) => {
  const { employee_id, employee_password } = req.body;
  if (!employee_id || !employee_password)
    return SendError400(res, EMessage.BadRequest + " please input all fields");

  const hashedPassword = await bcrypt.hash(employee_password, 10);
  connected.query(
    queries.updateUserPassword,
    [hashedPassword, employee_id],
    (err, results) => {
      if (err) return SendError400(res, err);
      return SendSuccess(res, "Password updated successfully");
    }
  );
};
// ------------------ Search User ------------------
const searchUser = (req, res) => {
  const { search_box } = req.body;
  const search_value = `%${search_box}%`;

  connected.query(
    queries.searchUser,
    [
      search_value,
      search_value,
      search_value,
      search_value,
      search_value,
      search_value,
    ], // 6 params
    (err, results) => {
      if (err) {
        console.error("searchUser error:", err);
        return res.status(500).json({ error: "Database error" });
      }
      if (!results.length) {
        return res.json({ resultCode: "search error" });
      }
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

  connected.query(
    queries.upload_image,
    [file.filename, employee_id],
    (err, result) => {
      if (err) return SendError500(res, err);
      if (!result.affectedRows) return SendError400(res, "Cannot update image");
      return res.json({
        resultCode: "success",
        imagePath: `http://localhost:7878/profile/${file.filename}`,
      });
    }
  );
};

const deleteUsers = async (req, res) => {
  try {
    const { employee_id: userToDeleteId, employee_password: adminPassword } =
      req.body;
    const adminId = req.user.employee_id;

    if (!userToDeleteId || !adminPassword) {
      return SendError400(
        res,
        EMessage.BadRequest + ": employee_id ຫຼື password ຂາດ"
      );
    }
    connected.query(
      queries.checkEmpStatus,
      [adminId],
      async (err, adminResults) => {
        if (err) {
          console.error("ເກີດຜິດພາດໃນການດຶງຂໍ້ມູນ Admin:", err);
          return SendError500(res, EMessage.Server);
        }
        if (!adminResults.length) {
          return SendError401(
            res,
            "ບໍ່ພົບຂໍ້ມູນ Admin ໃນຖານຂໍ້ມູນ (Token ອາດມີບັນຫາ)"
          );
        }

        const currentAdmin = adminResults[0];
        const isMatch = await bcrypt.compare(
          adminPassword,
          currentAdmin.employee_password
        );

        if (!isMatch) {
          return SendError400(res, "ລະຫັດຜ່ານ Admin ບໍ່ຖືກຕ້ອງ");
        }

        connected.query(
          queries.checkEmpStatus,
          [userToDeleteId],
          (err, empResults) => {
            if (err) {
              console.error("ເກີດຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ໃຊ້ທີ່ຈະລົບ:", err);
              return SendError500(res, EMessage.Server);
            }
            if (!empResults.length) {
              return SendError404(res, "ບໍ່ພົບຜູ້ໃຊ້ທີ່ຈະຖືກລົບ");
            }

            if (parseInt(userToDeleteId, 10) === adminId) {
              return SendError400(res, "ບໍ່ສາມາດລົບບັນຊີຂອງຕົນເອງໄດ້");
            }

            connected.query(queries.deleteUser, [userToDeleteId], (err) => {
              if (err) {
                console.error("ເກີດຜິດພາດຕອນລົບຜູ້ໃຊ້:", err);
                return SendError500(res, EMessage.Server);
              }
              return SendSuccess(res, SMessage.Delete + " ສຳເລັດ");
            });
          }
        );
      }
    );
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
  deleteUsers,
  updateUserPassword,
};
