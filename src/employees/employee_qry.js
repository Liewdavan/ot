const checkPhoneNumber = `SELECT phone_number FROM tbl_employees WHERE phone_number =?`;
const updateEmployee = `UPDATE tbl_employees SET                 first_name = ?,
                last_name = ?,
                phone_number = ?,
                role_id = ?,
                updated_at = NOW()
            WHERE employee_id = ? `;

module.exports={
checkPhoneNumber,
updateEmployee
}