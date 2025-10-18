// auth_user_query.js
const checkEmpByName = `
SELECT 
    e.employee_id, 
    e.first_name, 
    e.last_name,
    e.employee_password, 
    e.employee_status_id,
    e.phone_number, 

    e.village_id,
    v.village_name,

    d.district_id,
    d.district_name,

    p.province_id,
    p.province_name,

    r.role_id,
    r.role_name,

    pr.permission_id,
    pmt.permission_name,
    pr.status

FROM tbl_employees e
JOIN tbl_role r ON e.role_id = r.role_id
LEFT JOIN tbl_village v ON v.village_id = e.village_id
LEFT JOIN tbl_district d ON d.district_id = v.district_id
LEFT JOIN tbl_province p ON p.province_id = d.province_id

LEFT JOIN tbl_permission_role pr ON r.role_id = pr.role_id
LEFT JOIN tbl_permission pmt ON pr.permission_id = pmt.permission_id

WHERE e.first_name = ? 

`;

const addUser = `INSERT INTO tbl_employees (
    first_name, 
    last_name, 
    gender_id, 
    employee_password, 
    phone_number,  
    role_id, 
    village_id, 
    add_by, 
    created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
const checkPhoneNumberAdd = `
  SELECT employee_id 
  FROM tbl_employees 
  WHERE phone_number = ?;
`;
const checkPhoneNumber = `
    SELECT employee_id 
    FROM tbl_employees 
    WHERE phone_number = ? AND employee_id != ?;
`;
const phone_user = `
SELECT 
    e.employee_id,
    e.first_name,
    e.last_name,
    e.phone_number,
    e.employee_password,
    e.employee_status_id,
    e.gender_id,
    COALESCE(g.gender, 'ບໍ່ມີ') AS gender_name,
    e.village_id,
    COALESCE(v.village_name, 'ບໍ່ມີ') AS village_name,
    COALESCE(d.district_id, 0) AS district_id,
    COALESCE(d.district_name, 'ບໍ່ມີ') AS district_name,
    COALESCE(p.province_id, 0) AS province_id,
    COALESCE(p.province_name, 'ບໍ່ມີ') AS province_name,
    e.role_id,
    r.role_name,
    e.image,
    pr.permission_id,
    pmt.permission_name,
    pr.status
FROM tbl_employees e
LEFT JOIN tbl_gender g ON g.gender_id = e.gender_id
LEFT JOIN tbl_village v ON v.village_id = e.village_id
LEFT JOIN tbl_district d ON d.district_id = v.district_id
LEFT JOIN tbl_province p ON p.province_id = d.province_id
LEFT JOIN tbl_role r ON r.role_id = e.role_id
LEFT JOIN tbl_permission_role pr ON pr.role_id = r.role_id
LEFT JOIN tbl_permission pmt ON pr.permission_id = pmt.permission_id
WHERE e.phone_number = ?

`;

const updateUser = `CALL UpdateEmployee(?, ?, ?, ?, ?, ?, ?, ?);`;
const updateUserDirect = `
  UPDATE tbl_employees
  SET first_name = ?,
      last_name = ?,
      gender_id = ?,
      phone_number = ?,
      role_id = ?,
      employee_status_id = ?,
      village_id = ?,
      updated_at = NOW()
  WHERE employee_id = ?
`;
const register = `INSERT INTO tbl_employees (first_name,last_name,phone_number, role_id, employee_password, created_at, updated_at)VALUES (?,?,?, ?, ?, NOW(), NOW())`;
const deleteUser = `DELETE FROM tbl_employees WHERE employee_id =?`
const checkEmpStatus = `SELECT * FROM tbl_employees WHERE employee_id = ?`;
const searchUser = `
  SELECT
      e.employee_id,
      e.first_name,
      e.last_name,
      g.gender,
      e.gender_id,
      e.phone_number,
      r.role_name,
      e.role_id, 
      v.village_name,
      d.district_name,
      p.province_name,
      e.created_at
  FROM tbl_employees e
  LEFT JOIN tbl_gender g ON e.gender_id = g.gender_id
  LEFT JOIN tbl_role r ON e.role_id = r.role_id
  LEFT JOIN tbl_village v ON e.village_id = v.village_id
  LEFT JOIN tbl_district d ON v.district_id = d.district_id
  LEFT JOIN tbl_province p ON d.province_id = p.province_id
  WHERE e.first_name LIKE ?
     OR e.last_name LIKE ?
     OR CONCAT(e.first_name, ' ', e.last_name) LIKE ?
     OR e.phone_number LIKE ?
     OR v.village_name LIKE ?
     OR d.district_name LIKE ?
     OR p.province_name LIKE ?
     OR g.gender LIKE ?
  GROUP BY
      e.employee_id,
      e.first_name,
      e.last_name,
      g.gender,
      e.gender_id,
      e.phone_number,
      r.role_name,
      e.role_id, 
      v.village_name,
      d.district_name,
      p.province_name,
      e.created_at
`;
const getAllUser = `SELECT
    MIN(e.employee_id) AS employee_id,
    e.first_name,
    e.last_name,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    e.phone_number,
    MAX(e.created_at) AS created_at, -- แก้ไขตรงนี้ ลบบรรทัดซ้ำออก
    g.gender AS gender,
    e.gender_id,
    r.role_name,
    e.role_id,
    es.employee_status_name AS status,
    e.employee_status_id,
    v.village_id,
    v.village_name,
    d.district_id,
    d.district_name,
    p.province_id,
    p.province_name
FROM
    tbl_employees e
LEFT JOIN
    tbl_gender g ON e.gender_id = g.gender_id
LEFT JOIN
    tbl_role r ON e.role_id = r.role_id
LEFT JOIN
    tbl_employee_status es ON e.employee_status_id = es.employee_status_id
LEFT JOIN
    tbl_village v ON e.village_id = v.village_id
LEFT JOIN
    tbl_district d ON v.district_id = d.district_id
LEFT JOIN
    tbl_province p ON d.province_id = p.province_id
GROUP BY
    e.first_name,
    e.last_name,
    e.phone_number,
    g.gender,
    e.gender_id,
    r.role_name,
    e.role_id,
    es.employee_status_name,
    e.employee_status_id,
    v.village_id,
    v.village_name,
    d.district_id,
    d.district_name,
    p.province_id,
    p.province_name
ORDER BY
    employee_id DESC;`
const getOneUser = `SELECT gender, CONCAT( first_name," ",last_name) AS full_name, phone_number,role_name,created_at FROM tbl_employees
LEFT JOIN tbl_gender ON tbl_employees.gender_id = tbl_gender.gender_id
LEFT JOIN tbl_role ON tbl_employees.role_id = tbl_role.role_id WHERE employee_id = ?`
const upload_image = `update tbl_employees set image = ? where employee_id = ?`;
const getSuperAdminPassword = `SELECT employee_password FROM tbl_employees WHERE role_id = 1 LIMIT 1`;

const updateUserPassword = `UPDATE tbl_employees SET employee_password = ? WHERE employee_id = ?`;
const getImageUrl = `
SELECT 
    e.employee_id,
    e.first_name,
    e.last_name,
    e.phone_number,
    e.image,
    
    g.gender_id,
    g.gender,

    r.role_id,
    r.role_name,

    s.employee_status_id,
    s.employee_status_name,

    v.village_id,
    v.village_name,

    d.district_id,
    d.district_name,

    p.province_id,
    p.province_name

FROM tbl_employees AS e
LEFT JOIN tbl_gender AS g ON e.gender_id = g.gender_id
LEFT JOIN tbl_role AS r ON e.role_id = r.role_id
LEFT JOIN tbl_employee_status AS s ON e.employee_status_id = s.employee_status_id
LEFT JOIN tbl_village AS v ON e.village_id = v.village_id
LEFT JOIN tbl_district AS d ON v.district_id = d.district_id
LEFT JOIN tbl_province AS p ON d.province_id = p.province_id
WHERE e.employee_id = ?
`;

module.exports = {
    getImageUrl,
    checkEmpByName,
    addUser,
    checkPhoneNumber,
    register,
    updateUser,
    deleteUser,
    checkEmpStatus,
    searchUser,
    getAllUser,
    getOneUser,
    upload_image,
    getSuperAdminPassword,
    checkPhoneNumberAdd,
    updateUserPassword,
    updateUserDirect,
    phone_user


}