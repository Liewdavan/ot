const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const queries = require("./bank_service_query");
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")


const addBankService = (req, res) => {
    const { bank_name,bank_status_id } = req.body;

    if (!bank_name) {
        return SendError400(res, EMessage.BadRequest + " please check the bank name");
    }

    connected.query(queries.checkBankName, [bank_name], (err, result) => {
        if (err) {
            console.error("checkBankName error:", err);
            return SendError500(res, "Database error at checkBankName");
        }

        if (result.length) {
            return SendAlready(res, EMessage.InsertError + " because this bank is already in the system");
        }

        connected.query(queries.addBankService, [bank_name, bank_status_id], (err) => {
            if (err) {
                console.error("addBankService error:", err);
                return SendError500(res, "Database error at addBankService");
            }
            return SendCreate(res, SMessage.Insert + " this bank");
        });
    });
};

const getAllBankService = (req, res) => {
    connected.query(queries.getAllBankService, (err, result) => {
        if (err) {
            console.error("getAllBankService error:", err);
            return SendError500(res, "Database error at getAllBankService");
        }
        return SendSuccess(res, SMessage.SelectAll, result || []);
    });
};

const updateBankService = (req, res) => {
    const { bank_id, bank_name } = req.body;

    if (!bank_id) {
        return SendError400(res, EMessage.BadRequest + " please check the bank id");
    }
    if (!bank_name) {
        return SendError400(res, EMessage.BadRequest + " please check the bank name");
    }

    connected.query(queries.checkBankId, [bank_id], (err, result) => {
        if (err) {
            console.error("checkBankId error:", err);
            return SendError500(res, "Database error at checkBankId");
        }

        if (!result.length) {
            return SendError404(res, EMessage.NotFound + " no such bank id in the system");
        }

        connected.query(queries.checkBankName, [bank_name], (err, result) => {
            if (err) {
                console.error("checkBankName error:", err);
                return SendError500(res, "Database error at checkBankName");
            }

            if (result.length) {
                return SendAlready(res, EMessage.Already + " this name already exists in the system");
            }

            connected.query(queries.updateBankService, [bank_name, bank_id], (err) => {
                if (err) {
                    console.error("updateBankService error:", err);
                    return SendError500(res, "Database error at updateBankService");
                }
                return SendCreate(res, SMessage.Update + " the bank service");
            });
        });
    });
};


const updateBankStatus = (req, res) => {
    const { bank_id, bank_status_id } = req.body;

    if (!bank_id) {
        return SendError400(res, EMessage.BadRequest + " please check the bank id");
    }

    connected.query(queries.checkBankId, [bank_id], (err, result) => {
        if (err) {
            console.error("checkBankId error:", err);
            return SendError500(res, "Database error at checkBankId");
        }

        if (!result.length) {
            return SendError404(res, EMessage.NotFound + " no such bank id in the system");
        }
        connected.query(queries.updateBankStatus, [bank_status_id, bank_id], (err) => {
            if (err) {
                return SendError500(res, "Database error at updateBankStatus");
            }
            return SendCreate(res, SMessage.Update + " the bank status");
        });

    });



};



const deleteBankService = (req, res) => {
    const { bank_id } = req.body;

    if (!bank_id) {
        return SendError400(res, EMessage.BadRequest + " please check the bank id");
    }

    connected.query(queries.checkIdIn_tblDescriptions, [bank_id], (err, result) => {
        if (err) {
            console.error("checkIdIn_tblDescriptions error:", err);
            return SendError500(res, "Database error at checkIdIn_tblDescriptions");
        }

        if (result.length) {
            return SendError400(res, EMessage.Used + " can not delete because this id is used in other table");
        }

        connected.query(queries.checkBankId, [bank_id], (err, result) => {
            if (err) {
                console.error("checkBankId error:", err);
                return SendError500(res, "Database error at checkBankId");
            }

            if (!result.length) {
                return SendError404(res, EMessage.NotFound + " the bank service");
            }

            connected.query(queries.deleteBankService, [bank_id], (err) => {
                if (err) {
                    console.error("deleteBankService error:", err);
                    return SendError500(res, "Database error at deleteBankService");
                }
                return SendSuccess(res, SMessage.Delete + " the bank service");
            });
        });
    })

};




module.exports = {
    addBankService,
    getAllBankService,
    updateBankService,
    deleteBankService,
    updateBankStatus
};
