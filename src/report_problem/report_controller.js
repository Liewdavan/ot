// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const queries = require("./report_qry.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")

const addReport = (req, res) => {
    try {
        const { lottory_type_id, record_id, ot_date, listDescription } = req.body;

        if (!lottory_type_id) {
            return SendError400(res, EMessage.BadRequest + " please add the lottory type id");
        }

        if (!Array.isArray(listDescription) || listDescription.length === 0) {
            return SendError400(res, EMessage.BadRequest + " please add at least one description");
        }

        // If no record_id provided, create a new OT record first
        if (!record_id) {
            if (!ot_date) {
                return SendError400(res, EMessage.BadRequest + " please provide ot_date when creating new record");
            }
            
            // Create new OT record
            connected.query(queries.addOtRecord, [ot_date, 1], (err, result) => {
                if (err) {
                    console.error("DB Error creating OT record:", err);
                    return SendError500(res, "Database error");
                }
                
                const newRecordId = result.insertId;
                insertDescriptions(newRecordId);
            });
        } else {
            insertDescriptions(record_id);
        }

        function insertDescriptions(recordId) {
            const values = listDescription.map(item => [
                lottory_type_id,
                recordId,
                item.description,
                item.bank_id
            ]);
            
            connected.query(queries.addReportProblem, [values], (err, result) => {
                if (err) {
                    console.error("DB Error:", err);
                    return SendError500(res, "Database error");
                }
                return SendCreate(res, SMessage.Insert + " successful", { 
                    inserted: result.affectedRows,
                    record_id: recordId 
                });
            });
        }

    } catch (error) {
        console.error("addReport Error:", error);
        return SendError500(res, "Server error");
    }
};
const getAllReport = (req, res) => {

    connected.query(queries.getAllReport, (err, result) => {
        if (err) throw err;
        return SendSuccess(res, SMessage.SelectAll, result)
    })
}
const getOneReport = (req, res) => {
    const { description_id } = req.body;

    if (!description_id) {
        return SendError400(res, EMessage.BadRequest + " please provide description_id");
    }

    connected.query(queries.getOneReport, [description_id], (err, result) => {
        if (err) throw err;

        if (!result.length) {
            return SendError404(res, EMessage.NotFound + " description not found");
        }

        return SendAlready(res, SMessage.SelectOne, result[0]);
    });
};
const updateReport = (req, res) => {
    try {
        const { record_id, lottory_type_id, listDescription } = req.body;

        if (!record_id) {
            return SendError400(res, EMessage.BadRequest + " please provide record_id");
        }
        if (!lottory_type_id) {
            return SendError400(res, EMessage.BadRequest + " please add the lottory type id");
        }
        if (!Array.isArray(listDescription) || listDescription.length === 0) {
            return SendError400(res, EMessage.BadRequest + " please add at least one description");
        }

        // First, delete all existing descriptions for this record
        connected.query(queries.deleteReportByRecordId, [record_id], (err, deleteResult) => {
            if (err) {
                console.error("DB Error deleting old records:", err);
                return SendError500(res, "Database error");
            }

            // Then insert the new descriptions
            const values = listDescription.map(item => [
                lottory_type_id,
                record_id,
                item.description,
                item.bank_id
            ]);

            connected.query(queries.addReportProblem, [values], (err, result) => {
                if (err) {
                    console.error("DB Error inserting new records:", err);
                    return SendError500(res, "Database error");
                }
                return SendSuccess(res, "Update successful", { 
                    deleted: deleteResult.affectedRows,
                    inserted: result.affectedRows 
                });
            });
        });

    } catch (error) {
        console.error("updateReport Error:", error);
        return SendError500(res, "Server error");
    }
};

const deleteReport = (req, res) => {
    try {
        const { record_id } = req.body;

        if (!record_id) {
            return SendError400(res, EMessage.BadRequest + " please provide record_id");
        }

        // First delete all descriptions for this record
        connected.query(queries.deleteReportByRecordId, [record_id], (err, deleteResult) => {
            if (err) {
                console.error("DB Error deleting descriptions:", err);
                return SendError500(res, "Database error");
            }

            // Then delete the OT record itself
            connected.query(queries.deleteOtRecord, [record_id], (err, otDeleteResult) => {
                if (err) {
                    console.error("DB Error deleting OT record:", err);
                    return SendError500(res, "Database error");
                }

                return SendSuccess(res, "Delete successful", { 
                    descriptionsDeleted: deleteResult.affectedRows,
                    otRecordDeleted: otDeleteResult.affectedRows 
                });
            });
        });

    } catch (error) {
        console.error("deleteReport Error:", error);
        return SendError500(res, "Server error");
    }
};
const getAllLottory = (req, res) => {
    connected.query(queries.getAllLottory, (err, result)=>{
        if(err)throw err;
        if(!result){
            return SendError404(res, EMessage.NotFound + "the lottory type")
        }
        return SendSuccess(res, SMessage.SelectAll, result)
    })
}

module.exports = {
    addReport,
    getAllReport,
    getOneReport,
    updateReport,
    deleteReport,
    getAllLottory
}
// my API report