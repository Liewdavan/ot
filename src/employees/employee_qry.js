const checkPhoneNumber = `SELECT phone_number FROM tbl_employees WHERE phone_number =?`;
const updateEmployee = `UPDATE tbl_employees SET
                gender_id=?,
                first_name = ?,
                last_name = ?,  
                phone_number = ?,
                role_id = ?,
                updated_at = NOW()
            WHERE employee_id = ? `;

const updateEmployeeAmin = `UPDATE tbl_employees SET
                gender_id=?,
                first_name = ?,
                last_name = ?,
                phone_number = ?,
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

module.exports = {
    checkPhoneNumber,
    updateEmployee,
    updateEmployeeAmin,
    updateEmployeeAddress,
    dropDownOneAddress,
    dropDownAllAddress,
    dropDownRole
}