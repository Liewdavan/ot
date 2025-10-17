const add_otRecord = `
  INSERT INTO tbl_ot_records (start_time, end_time, total_hours, ot_date, ot_type_id, created_at)
  VALUES (?, ?, ?, ?, ?, NOW())`;
const checkOtDate = `SELECT record_id FROM tbl_ot_records WHERE ot_date = ? LIMIT 1`
const add_otRecordDetail = `
  INSERT INTO tbl_ot_records_detail (record_id, employee_id, add_by, created_at)
  VALUES (?, ?, ?, NOW())`;
const findRecordIdByDate = `
  SELECT record_id FROM tbl_ot_records WHERE ot_date = ?
`;
// Update times and total_hours for an existing record
const update_otRecordTimes = `
  UPDATE tbl_ot_records
  SET start_time = ?, end_time = ?, total_hours = ?, updated_at = CURRENT_TIMESTAMP
  WHERE record_id = ?
`;

const getEmployeeOTByYear = `CALL GetEmployeeOTByYear(?, ?)`
const EmployeeOTByMonth = `CALL EmployeeOTMonthlySummary(?, ?)`
const viewOTByEmpId = `CALL get_ot_report_by_employeeId(?)`


const getUserById = `SELECT first_name, last_name FROM tbl_employees WHERE employee_id = ?`
const dropdownEmployees = `SELECT employee_id, CONCAT(first_name, " ", last_name) AS full_name FROM tbl_employees`
const dropdownGender = ` SELECT * FROM tbl_gender`
const summarySql = `
  SELECT 
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    r.role_id,
    r.role_name,
    COUNT(*) AS total_days_in_month,
    SUM(hours_per_day) AS total_hours_in_month
  FROM (
    SELECT 
      d.employee_id,
      DATE(o.ot_date) AS ot_date,
      LEAST(3, SUM(TIMESTAMPDIFF(HOUR, o.start_time, o.end_time))) AS hours_per_day
    FROM tbl_ot_records o
    JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
    WHERE YEAR(o.ot_date) = ? AND MONTH(o.ot_date) = ?
    GROUP BY d.employee_id, DATE(o.ot_date)
  ) x
  JOIN tbl_employees e ON x.employee_id = e.employee_id
  JOIN tbl_role r ON e.role_id = r.role_id
  GROUP BY e.employee_id, e.first_name, e.last_name, r.role_id, r.role_name
  ORDER BY e.employee_id;
`;

const detailSql = `
  SELECT 
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    r.role_id,
    r.role_name,
    CONCAT(TIME(MIN(o.start_time)), ' - ', TIME(MAX(o.end_time))) AS ot_time,
    LEAST(3, SUM(TIMESTAMPDIFF(HOUR, o.start_time, o.end_time))) AS total_hours_each_day,
    DATE(o.ot_date) AS ot_date
  FROM tbl_ot_records o
  JOIN tbl_ot_records_detail d ON o.record_id = d.record_id
  JOIN tbl_employees e ON d.employee_id = e.employee_id
  JOIN tbl_role r ON e.role_id = r.role_id
  WHERE YEAR(o.ot_date) = ? AND MONTH(o.ot_date) = ?
  GROUP BY e.employee_id, e.first_name, e.last_name, r.role_id, r.role_name, DATE(o.ot_date)
  ORDER BY e.employee_id, DATE(o.ot_date);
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
ORDER BY e.employee_id ASC`;


// Remove one employee's OT assignment on a specific date
const remove_otRecordDetail = `
  DELETE d FROM tbl_ot_records_detail d
  INNER JOIN tbl_ot_records r ON r.record_id = d.record_id
  WHERE d.employee_id = ? AND r.ot_date = ?
`;

// Cleanup: remove records that have no details left on that date
const deleteOrphanRecordsByDate = `
  DELETE r FROM tbl_ot_records r
  LEFT JOIN tbl_ot_records_detail d ON r.record_id = d.record_id
  WHERE r.ot_date = ? AND d.record_id IS NULL
`;

const clearAssignmentEmployee = `
UPDATE tbl_ot_records_detail
SET employee_id = ?, add_by = ?, updated_at = NOW()
WHERE ot_detail_id = ?`

// const testAPI = `SET @param_month = '?';

// WITH RECURSIVE date_range AS(
//   SELECT DATE(CONCAT(@param_month, '-01')) AS dt
//     UNION ALL
//     SELECT DATE_ADD(dt, INTERVAL 1 DAY)
//     FROM date_range
//     WHERE dt < LAST_DAY(DATE(CONCAT(@param_month, '-01')))
// )
// SELECT
// d.dt AS ot_date,
//   s.record_id,
//   s.start_time,
//   s.end_time,
//   s.total_hours,
//   s.ot_type_id,
//   s.created_at,
//   s.updated_at,
//   CONCAT(
//     '[',
//     GROUP_CONCAT(
//       CONCAT(
//         '{',
//         '"ot_detail_id":"', a.ot_detail_id, '",',
//         '"employee_id":"', a.employee_id, '",',
//         '"name":"', e.first_name, '",',
//         '"last_name":"', e.last_name, '"',
//         '}'
//       )
//     ),
//     ']'
//   ) AS result
// FROM date_range d
// LEFT JOIN tbl_ot_records s ON DATE(s.ot_date) = d.dt
// LEFT JOIN tbl_ot_records_detail a ON a.record_id = s.record_id
// LEFT JOIN tbl_employees e ON a.employee_id = e.employee_id
// GROUP BY d.dt, s.record_id
// ORDER BY d.dt, s.record_id;`
const showOtEmployee = `WITH RECURSIVE date_range AS (
        SELECT DATE(CONCAT(?, '-01')) AS dt
        UNION ALL
        SELECT DATE_ADD(dt, INTERVAL 1 DAY)
        FROM date_range
        WHERE dt < LAST_DAY(DATE(CONCAT(?, '-01')))
      )
      SELECT
        d.dt AS ot_date,
        s.record_id,
        s.start_time,
        s.end_time,
        s.total_hours,
        s.ot_type_id,
        s.created_at,
        s.updated_at,
        CONCAT(
          '[',
          GROUP_CONCAT(
            CONCAT(
              '{',
              '"ot_detail_id":"', a.ot_detail_id, '",',
              '"employee_id":"', a.employee_id, '",',
              '"name":"', e.first_name, '",',
              '"last_name":"', e.last_name, '"',
              '}'
            )
          ),
          ']'
        ) AS list_employee
      FROM date_range d
      LEFT JOIN tbl_ot_records s ON DATE(s.ot_date) = d.dt
      LEFT JOIN tbl_ot_records_detail a ON a.record_id = s.record_id
      LEFT JOIN tbl_employees e ON a.employee_id = e.employee_id
      GROUP BY d.dt, s.record_id
      ORDER BY d.dt, s.record_id`;

const countEmployeesInDate = `
  SELECT COUNT(*) AS count
  FROM tbl_ot_records_detail d
  INNER JOIN tbl_ot_records r ON r.record_id = d.record_id
  WHERE r.ot_date = ?
`;
const countEmployees = "SELECT COUNT(*) AS count FROM tbl_ot_records_detail WHERE record_id = ?"





module.exports = {
  dropdownGender,
  countEmployees,
  checkOtDate,
  add_otRecord,
  add_otRecordDetail,
  getUserById,
  getEmployeeOTByYear,
  EmployeeOTByMonth,
  dropdownEmployees,
  reportOtHours,
  viewOTByEmpId,
  summarySql,
  detailSql,

  remove_otRecordDetail,
  deleteOrphanRecordsByDate,
  findRecordIdByDate,
  update_otRecordTimes,
  clearAssignmentEmployee,
  showOtEmployee,
  countEmployeesInDate
}
