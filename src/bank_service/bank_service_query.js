const addBankService = `INSERT INTO tbl_bank(bank_name)VALUE(?)`
const getAllBankService = `SELECT * FROM tbl_bank`
const updateBankService = `UPDATE tbl_bank SET bank_name = ? WHERE bank_id = ?`
const checkBankName = `SELECT * FROM tbl_bank WHERE bank_name = ? `
const checkIdIn_tblDescriptions = ` SELECT * FROM tbl_descriptions WHERE bank_id =?`
const deleteBankService = ` DELETE FROM tbl_bank WHERE bank_id = ?`
const checkBankId = `SELECT * FROM tbl_bank WHERE bank_id = ?`

module.exports = {
    addBankService,
    getAllBankService,
    updateBankService,
    checkBankName,
    checkIdIn_tblDescriptions,
    deleteBankService,
    checkBankId

}