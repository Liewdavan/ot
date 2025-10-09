const addReportProblem = `
  INSERT INTO tbl_descriptions
  (lottory_type_id,record_id, description, bank_id)
  VALUES ?
`;

const getAllLottory = `SELECT * FROM tbl_lottory_type`

const getAllReport = `
SELECT
    r.record_id,
    DATE_FORMAT(r.ot_date, '%Y-%m-%d') AS ot_date,
    (SELECT d_inner.lottory_type_id
     FROM tbl_descriptions d_inner
     WHERE d_inner.record_id = r.record_id
     LIMIT 1) AS lottory_type_id,

    IFNULL(
        (SELECT
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'bank_id', d.bank_id,
                    'description', d.description
                )
            )
        FROM tbl_descriptions d
        WHERE d.record_id = r.record_id),
    '[]') AS listDescription
FROM
    tbl_ot_records r
ORDER BY
    r.ot_date DESC;
`;

const getOneReport = `SELECT 
tbl_descriptions.lottory_type_id,
tbl_lottory_type.lottory_type_name,
description,
tbl_descriptions.bank_id, 
tbl_bank.bank_name
FROM tbl_descriptions 
LEFT JOIN tbl_lottory_type ON tbl_descriptions.lottory_type_id = tbl_lottory_type.lottory_type_id
LEFT JOIN tbl_bank ON tbl_descriptions.bank_id = tbl_bank.bank_id WHERE description_id  = ?`

const updateReportProblem = `UPDATE tbl_descriptions
SET 
  lottory_type_id = ?,
  description = ?,
  record_id = ?,
  bank_id = ?
WHERE description_id = ?
`

const deleteReportByRecordId = `DELETE FROM tbl_descriptions WHERE record_id = ?`

const addOtRecord = `INSERT INTO tbl_ot_records (ot_date, ot_type_id, start_time, end_time, total_hours) VALUES (?, ?, '00:00:00', '00:00:00', 0)`

const deleteOtRecord = `DELETE FROM tbl_ot_records WHERE record_id = ?`

module.exports = {
  addReportProblem,
  getAllReport,
  getOneReport,
  updateReportProblem,
  deleteReportByRecordId,
  addOtRecord,
  deleteOtRecord,
  getAllLottory
}