const add_otRecord = `
  INSERT INTO tbl_ot_records
    (start_time, end_time, total_hours, ot_date, ot_type_id, created_at)
  VALUES
    (?,?,?,?,?, CURRENT_TIMESTAMP)
`;
const add_otRecordDetail = `
  INSERT INTO tbl_ot_records_detail
    (record_id, employee_id, add_by, created_at)
  VALUES
    (?,?,?,CURRENT_TIMESTAMP)
`;
const getEmployeeOTByYear = `CALL GetEmployeeOTByYear(?, ?)`
const EmployeeOTByMonth = `CALL EmployeeOTMonthlySummary(?, ?)`
const viewOTByEmpId = `CALL get_ot_report_by_employeeId(?)`


const getUserById = `SELECT first_name, last_name FROM tbl_employees WHERE employee_id = ?`
const dropdownEmployees = `SELECT employee_id, CONCAT(first_name, " ", last_name) AS full_name FROM tbl_employees`

// const sumEmployeeOtByMonth = `SELECT 
//     e.employee_id,
//     e.first_name,
//     e.last_name,
//     r.role_id,
//     r.role_name,
//     summary.total_days_in_month,
//     summary.total_hours_in_month,
//     CONCAT(TIME(o.start_time), ' - ', TIME(o.end_time)) AS ot_time,
//     TIMESTAMPDIFF(HOUR, o.start_time, o.end_time) AS total_hours_each_day,
//     o.ot_date
// FROM tbl_ot_records o
// JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
// JOIN tbl_employees e ON d.employee_id = e.employee_id
// JOIN tbl_role r ON e.role_id = r.role_id
// JOIN (
//     SELECT 
//         e2.employee_id,
//         COUNT(DISTINCT o2.ot_date) AS total_days_in_month,
//         SUM(TIMESTAMPDIFF(HOUR, o2.start_time, o2.end_time)) AS total_hours_in_month
//     FROM tbl_ot_records o2
//     JOIN tbl_ot_records_detail d2 ON o2.record_id = d2.record_id
//     JOIN tbl_employees e2 ON d2.employee_id = e2.employee_id
//     WHERE YEAR(o2.ot_date) = ? 
//       AND MONTH(o2.ot_date) = ?
//     GROUP BY e2.employee_id
// ) summary ON summary.employee_id = e.employee_id
// WHERE YEAR(o.ot_date) = ? 
//   AND MONTH(o.ot_date) = ?
// ORDER BY e.employee_id ASC, o.ot_date ASC;
// `

const summarySql = `
  SELECT 
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    r.role_id,
    r.role_name,
    COUNT(DISTINCT o.ot_date) AS total_days_in_month,
    SUM(TIMESTAMPDIFF(HOUR, o.start_time, o.end_time)) AS total_hours_in_month
  FROM tbl_ot_records o
  JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
  JOIN tbl_employees e ON d.employee_id = e.employee_id
  JOIN tbl_role r ON e.role_id = r.role_id
  WHERE YEAR(o.ot_date) = ? AND MONTH(o.ot_date) = ?
  GROUP BY e.employee_id, e.first_name, e.last_name, r.role_id, r.role_name
  ORDER BY e.employee_id;
`;

const detailSql = `
  SELECT 
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    r.role_id,
    r.role_name,
    CONCAT(TIME(o.start_time), ' - ', TIME(o.end_time)) AS ot_time,
    TIMESTAMPDIFF(HOUR, o.start_time, o.end_time) AS total_hours_each_day,
    o.ot_date
  FROM tbl_ot_records o
  JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
  JOIN tbl_employees e ON d.employee_id = e.employee_id
  JOIN tbl_role r ON e.role_id = r.role_id
  WHERE YEAR(o.ot_date) = ? AND MONTH(o.ot_date) = ?
  ORDER BY e.employee_id, o.ot_date;
`;
const reportOtHours = `
SELECT 
    e.employee_id,
    e.first_name,
    e.last_name,
    r.role_id,
    r.role_name,
    COUNT(DISTINCT o.ot_date) AS total_days_in_month,       
    SUM(TIMESTAMPDIFF(HOUR, o.start_time, o.end_time)) AS total_hours_in_month,  
    MIN(o.ot_date) AS ot_date_start,
    MAX(o.ot_date) AS ot_date_end,
    CONCAT(
        TIME(MIN(o.start_time)), ' - ', TIME(MAX(o.end_time))
    ) AS ເວລາເລີ່ມແລະສິ້ນສຸດ  
FROM tbl_ot_records o
JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
JOIN tbl_employees e ON d.employee_id = e.employee_id
JOIN tbl_role r ON e.role_id = r.role_id
WHERE o.ot_date BETWEEN ? AND ?
GROUP BY e.employee_id, e.first_name, e.last_name, r.role_id, r.role_name
ORDER BY e.employee_id ASC`

export default {
  add_otRecord,
  add_otRecordDetail,
  getUserById,
  getEmployeeOTByYear,
  EmployeeOTByMonth,
  dropdownEmployees,
  reportOtHours,
  viewOTByEmpId,
  summarySql,
  detailSql
};
