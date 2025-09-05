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
const EmployeeOTByMonth = `CALL EmployeeOTByMonths(?, ?)`

const getUserById = `SELECT first_name, last_name FROM tbl_employees WHERE employee_id = ?`
const dropdownEmployees = `SELECT employee_id, CONCAT(first_name, " ", last_name) AS full_name FROM tbl_employees`
module.exports = {
  add_otRecord,
  add_otRecordDetail,
  getUserById,
  getEmployeeOTByYear,
  EmployeeOTByMonth,
  dropdownEmployees
};
