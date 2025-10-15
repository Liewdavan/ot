const checkPhoneNumber = `SELECT phone_number FROM tbl_employees WHERE phone_number =?`;
const checkPhoneNumbers = `
    SELECT employee_id 
    FROM tbl_employees 
    WHERE phone_number = ? AND employee_id != ?;
`;
const empId = `SELECT * FROM tbl_employees WHERE employee_id = ?`;
const updateEmployee = `UPDATE tbl_employees SET
                gender_id=?,
                first_name = ?,
                last_name = ?,  
                phone_number = ?,
                updated_at = CURRENT_DATE
            WHERE employee_id = ? `;

const updateEmployeeAmin = `UPDATE tbl_employees SET
                first_name = ?,
                last_name = ?,
                role_id = ?,
                updated_at = NOW()
            WHERE employee_id = ? `;
const updateEmployeeAddress = `UPDATE tbl_employees SET village_id = ?, updated_at = NOW() WHERE employee_id = ? `;
const dropDownOneAddress = `
        SELECT 
            v.village_id,
            v.village_name,
            d.district_id,
            d.district_name,
            p.province_id,
            p.province_name
        FROM tbl_village v
        LEFT JOIN tbl_district d ON v.district_id = d.district_id
        LEFT JOIN tbl_province p ON d.province_id = p.province_id
        WHERE v.village_id = ?;
    `;
const dropDownAllAddress = `
        SELECT 
            v.village_id,
            v.village_name,
            d.district_name,
            p.province_name
        FROM tbl_village v
        LEFT JOIN tbl_district d ON v.district_id = d.district_id
        LEFT JOIN tbl_province p ON d.province_id = p.province_id
    `;
const dropDownRole = `SELECT role_id, role_name FROM tbl_role`;
const addEmployee = `INSERT INTO tbl_employees (first_name, last_name, role_id, add_by, created_at)VALUES(?,?,?,?,CURRENT_TIMESTAMP)`
const getAllEmployees = `SELECT CONCAT( first_name, " ",last_name) AS full_name,role_name FROM tbl_employees 
LEFT JOIN tbl_role ON tbl_employees.role_id = tbl_role.role_id `


module.exports = {
    checkPhoneNumber,
    updateEmployee,
    updateEmployeeAmin,
    updateEmployeeAddress,
    dropDownOneAddress,
    dropDownAllAddress,
    dropDownRole,
    addEmployee,
    getAllEmployees,
    checkPhoneNumbers,
    empId
}