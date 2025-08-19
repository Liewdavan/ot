const checkEmpByName = `SELECT * FROM tbl_employees WHERE first_name = ?`;
const addEmployee = `INSERT INTO tbl_employees(first_name, last_name, phone_number, role_id, employee_status_id,add_by, created_at)
VALUES(?,?,?,?,?,1,NOW())`;
const checkPhoneNumber = `SELECT phone_number FROM tbl_employees WHERE phone_number =?`;

module.exports={
    checkEmpByName,
    addEmployee,
    checkPhoneNumber

}