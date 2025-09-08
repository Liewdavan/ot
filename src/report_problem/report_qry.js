const addReportProblem = `
  INSERT INTO tbl_descriptions
  (lottory_type_id, description, record_id, bank_id, created_at)
  VALUES ?
`;


const getAllReport = `SELECT 
tbl_descriptions.lottory_type_id,tbl_lottory_type.lottory_type_name,
tbl_descriptions.record_id,tbl_ot_records.start_time,tbl_ot_records.end_time,tbl_ot_records.ot_date,
description,
tbl_descriptions.bank_id, tbl_bank.bank_name 
FROM tbl_descriptions 
LEFT JOIN tbl_lottory_type ON tbl_descriptions.lottory_type_id = tbl_lottory_type.lottory_type_id
LEFT JOIN tbl_ot_records ON tbl_descriptions.record_id = tbl_ot_records.record_id
LEFT JOIN tbl_bank ON tbl_descriptions.bank_id = tbl_bank.bank_id`

const getOneReport = `SELECT 
tbl_descriptions.lottory_type_id,tbl_lottory_type.lottory_type_name,
tbl_descriptions.record_id,tbl_ot_records.start_time,tbl_ot_records.end_time,tbl_ot_records.ot_date,
description,
tbl_descriptions.bank_id, tbl_bank.bank_name 
FROM tbl_descriptions 
LEFT JOIN tbl_lottory_type ON tbl_descriptions.lottory_type_id = tbl_lottory_type.lottory_type_id
LEFT JOIN tbl_ot_records ON tbl_descriptions.record_id = tbl_ot_records.record_id
LEFT JOIN tbl_bank ON tbl_descriptions.bank_id = tbl_bank.bank_id WHERE description_id  = ?`

const updateReportProblem = `UPDATE tbl_descriptions 
SET 
  description = CASE description_id
    WHEN 1 THEN 'update data 1'
    WHEN 2 THEN 'update data 2'
  END,
  bank_id = CASE description_id
    WHEN 1 THEN 5
    WHEN 2 THEN 6
  END
WHERE description_id IN (1,2);
`


module.exports = {
    addReportProblem,
    getAllReport,
    getOneReport,
    updateReportProblem
}