// auth_user_query.js
const checkEmpByName = `SELECT * FROM tbl_employees WHERE first_name = ?`;
const addEmployee = `INSERT INTO tbl_employees (first_name, last_name, phone_number, employee_password, role_id, add_by, created_at
) VALUES (?, ?, ?, ?, ?, ?, NOW())`;
const checkPhoneNumber = `SELECT phone_number FROM tbl_employees WHERE phone_number =?`;
const register = `INSERT INTO tbl_employees (first_name, employee_password, created_at, updated_at)VALUES (?, ?, NOW(), NOW())`;
const updateUser = `CALL UpdateEmployee(?,?,?,?,?,?,?)`;
const deleteUser = `DELETE FROM tbl_employees WHERE employee_id =?` 
const checkEmpStatus = `SELECT * FROM tbl_employees WHERE employee_id = ?`;
module.exports={
    checkEmpByName,
    addEmployee,
    checkPhoneNumber,
    register,
    updateUser,
    deleteUser,
    checkEmpStatus


}