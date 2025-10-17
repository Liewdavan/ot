const addBankService = `INSERT INTO tbl_bank(bank_name, bank_status_id, created_at)VALUE(?,?,NOW())`
const getAllBankService = `SELECT bank_id, bank_name, tbl_bank.bank_status_id, tbl_bank_status.bank_status_name, created_at, updated_at FROM tbl_bank
LEFT JOIN tbl_bank_status ON tbl_bank.bank_status_id = tbl_bank_status.bank_status_id`
const updateBankService = `UPDATE tbl_bank SET bank_name = ?, updated_at = NOW() WHERE bank_id = ?`
const checkBankName = `SELECT * FROM tbl_bank WHERE bank_name = ? `
const checkIdIn_tblDescriptions = ` SELECT * FROM tbl_descriptions WHERE bank_id =?`
const deleteBankService = ` DELETE FROM tbl_bank WHERE bank_id = ?`
const checkBankId = `SELECT * FROM tbl_bank WHERE bank_id = ?`
const updateBankStatus =  `UPDATE tbl_bank SET bank_status_id = ?, updated_at = NOW() WHERE bank_id = ?`

module.exports = {
    addBankService,
    getAllBankService,
    updateBankService,
    checkBankName,
    checkIdIn_tblDescriptions,
    deleteBankService,
    checkBankId,
    updateBankStatus

}