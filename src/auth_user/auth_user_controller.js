// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const queries = require("./auth_user_query.js");
const connected = require("../../connection/connection.js");
const util = require("util");
const query = util.promisify(connected.query).bind(connected);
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
  let { first_name, last_name, phone_number, role_id, employee_password } =
    req.body;

  if (!first_name && !employee_password && !phone_number) {
    return res.json("no data");
  }
  if (phone_number.length < 8) {
    return res.status(400).json({ status: false, message: 'Phone number must be at least 8 digits' });
  }
  phone_number = phone_number.length >= 8 ? phone_number.slice(0, 10) : `20${phone_number}`;
  connected.query(
    queries.phone_user,
    [phone_number],
    async (err, results) => {
      if (err) throw err;
      if (results.length > 0) return SendError400(res, "ເບີໂທນີ້ໄດ້ຖືກນຳໃຊ້ແລ້ວ");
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
  let { phone_number, employee_password } = req.body;
  if (!phone_number || !employee_password) {
    return SendError400(res, "Please input all fields");
  }
  if (phone_number.length < 8) {
    return res.status(400).json({ status: false, message: 'Phone number must be at least 8 digits' });
  }
  phone_number = phone_number.length >= 8 ? phone_number.slice(0, 10) : `20${phone_number}`;
  console.log('Using phone_number:', phone_number);

  connected.query(queries.phone_user, [phone_number], async (error, results) => {
    if (error) return SendError500(res, error);


    if (results.length === 0) {
      return SendError401(res, "Invalid phone_number or password");
    }

    const employee = results[0];


    const validPassword = await bcrypt.compare(employee_password, employee.employee_password);
    if (!validPassword) {
      return SendError401(res, "Invalid phone_number or password");
    }
    // const isMatch = await bcrypt.compare(employee_password, employee.employee_password);

    //   if (!isMatch) {
    //     return res.status(401).json({
    //       success: false,
    //       message: "Invalid phone_number or password",
    //     });
    //   }

    // permissions array
    const permissions = results
      .filter(r => r.permission_id)
      .map(r => ({
        permission_id: r.permission_id,
        permission_name: r.permission_name,
        status: r.status
      }));

    const accessToken = jwt.sign({
      employee_id: employee.employee_id,
      employee_status_id: employee.employee_status_id,
      role_id: employee.role_id,
      role: employee.role_name,
      gender_id: employee.gender_id,
      gender_name: employee.gender_name,
      village_id: employee.village_id,
      village_name: employee.village_name,
      district_id: employee.district_id,
      district_name: employee.district_name,
      province_id: employee.province_id,
      province_name: employee.province_name
    }, secretkey, { expiresIn: "1d" });

    return res.json({
      resultCode: "OK",
      accessToken,
      payload: {
        employee_id: employee.employee_id,
        first_name: employee.first_name,
        last_name: employee.last_name,
        phone_number: employee.phone_number,
        gender_id: employee.gender_id,
        gender_name: employee.gender_name,
        village_id: employee.village_id,
        village_name: employee.village_name,
        district_id: employee.district_id,
        district_name: employee.district_name,
        province_id: employee.province_id,
        province_name: employee.province_name,
        role_id: employee.role_id,
        role_name: employee.role_name,
        image: employee.image || null,
        employee_status_id: employee.employee_status_id,
      },
      permissions
    });
  });
};
const addUser = async (req, res) => {
  try {
    let {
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
    if (phone_number.length < 8) {
      return res.status(400).json({ status: false, message: 'Phone number must be at least 8 digits' });
    }
    phone_number = phone_number.length >= 8 ? phone_number.slice(0, 10) : `20${phone_number}`;
    console.log('Using phone_number:', phone_number);

    connected.query(
      queries.checkPhoneNumberAdd,
      [phone_number],
      async (err, results) => {
        if (err) return SendError400(res, err);
        if (results.length > 0)
          return SendError400(res, "Phone number already exists");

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
    let {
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
    if (phone_number.length < 8) {
      return res.status(400).json({ status: false, message: 'Phone number must be at least 8 digits' });
    }
    phone_number = phone_number.length >= 8 ? phone_number.slice(0, 10) : `20${phone_number}`;
    console.log('Using phone_number:', phone_number);

    connected.query(queries.checkPhoneNumber, [phone_number, employee_id], (err, results) => {
      if (err) {
        console.error("checkPhoneNumber error:", err);
        return SendError500(res, EMessage.Server);
      }

      if (results.length > 0) {
        return SendError400(res, "ເບີໂທນີ້ໄດ້ຖືກນຳໃຊ້ແລ້ວ");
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
                return SendSuccess(res, SMessage.Update + " ພະນັກງານສຳເລັດແລ້ວ");
              }
            );
            return;
          }

          return SendSuccess(res, SMessage.Update + " ພະນັກງານສຳເລັດແລ້ວ");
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
  if (!search_box || search_box.trim() === '') {
    return res.json([]);
  }
  const search_value = `%${search_box}%`;

  connected.query(
    queries.searchUser,
    [
      search_value, search_value, search_value, search_value,
      search_value, search_value, search_value, search_value
    ], // 8 params is correct
    (err, results) => {
      if (err) {
        console.error("searchUser error:", err);
        return res.status(500).json({ error: "Database error" });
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
const upload_image = async (req, res) => {
  try {
    const employee_id = req.user?.employee_id;
    const file = req.file;
    if (!employee_id) return SendError400(res, "User not authenticated");
    if (!file) return SendError400(res, "Please upload image first");

    console.log("Employee ID:", employee_id, "Filename:", file.filename);

    const selectSql = "SELECT image FROM tbl_employees WHERE employee_id = ?";
    const rows = await query(selectSql, [employee_id]);

    if (!rows || rows.length === 0) {
      return SendError400(res, "Employee not found");
    }
    const currentImage = rows[0].image;
    if (currentImage === file.filename) {
      return res.json({
        resultCode: "success",
        message: "Image already up-to-date",
        imagePath: `${process.env.BASE_URL_AUTHUSER || "http://128.199.85.114:7878"}/profile/${file.filename}`,
      });
    }
    const updateSql = "UPDATE tbl_employees SET image = ? WHERE employee_id = ?";
    const result = await query(updateSql, [file.filename, employee_id]);

    if (!result.affectedRows) {
      return SendError400(res, "Cannot update image");
    }
    return res.json({
      resultCode: "success",
      message: "Image updated successfully",
      imagePath: `${process.env.BASE_URL_AUTHUSER || "http://128.199.85.114:7878"}/profile/${file.filename}`,
    });

  } catch (error) {
    console.error("upload_image error:", error);
    return SendError500(res, "Server error");
  }
};
const getProfileUrl = (req, res) => {
  const { employee_id } = req.body;

  if (!employee_id) {
    return res.status(400).json({ resultCode: "employee_id is required" });
  }

  connected.query(queries.getImageUrl, [employee_id], (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ resultCode: "internal server error" });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ resultCode: "link not found" });
    }

    const picture_path = results[0].image;
    const baseUrl = "http://128.199.85.114:7878";

    return res.json({
      resultCode: "success",
      data: {
        ...results[0],
        picture_url: `${baseUrl}/profile/${picture_path}`,
      },
    });
  });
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
  getProfileUrl
};
