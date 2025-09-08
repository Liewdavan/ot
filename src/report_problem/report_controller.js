// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const queries = require("./report_qry.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")

const addReport = (req, res) => {
    try {
        const { lottory_type_id, record_id, listDescription } = req.body;

        if (!lottory_type_id) {
            return SendError400(res, EMessage.BadRequest + " please add the lottory type id");
        }

        if (!Array.isArray(listDescription) || listDescription.length === 0) {
            return SendError400(res, EMessage.BadRequest + " please add at least one description");
        }

        // เตรียม values
        const values = listDescription.map(item => [
            lottory_type_id,
            item.description,
            record_id,
            item.bank_id,
            new Date()   // หรือใช้ NOW() จาก SQL ก็ได้
        ]);
        connected.query(queries.addReportProblem, [values], (err, result) => {
            if (err) {
                console.error("DB Error:", err);
                return SendError500(res, "Database error");
            }
            return SendCreate(res, SMessage.Insert + " successful", { inserted: result.affectedRows });
        });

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
        const { description_id, lottory_type_id, record_id, listDescription } = req.body;

        if (!description_id) {
            return SendError400(res, EMessage.BadRequest + " please provide description_id");
        }
        if (!lottory_type_id) {
            return SendError400(res, EMessage.BadRequest + " please add the lottory type id");
        }
                if (!record_id) {
            return SendError400(res, EMessage.BadRequest + " please add the record_id");
        }
        if (!Array.isArray(listDescription) || listDescription.length === 0) {
            return SendError400(res, EMessage.BadRequest + " please add at least one description");
        }

        let updated = 0;

        listDescription.forEach((item, index) => {
            connected.query(
                queries.updateReportProblem,
                [lottory_type_id, item.description, record_id, item.bank_id, description_id],
                (err, result) => {
                    if (err) {
                        console.error("DB Error:", err);
                        return SendError500(res, "Database error");
                    }

                    updated += result.affectedRows;

                    // ส่ง response หลัง loop เสร็จ
                    if (index === listDescription.length - 1) {
                        return SendSuccess(res, "Update successful", { updated });
                    }
                }
            );
        });

    } catch (error) {
        console.error("updateReport Error:", error);
        return SendError500(res, "Server error");
    }
};



// const addReports = (req, res) => {
//     try {
//         const { lottory_type_id, record_id, listDescription } = req.body;

//         if (!lottory_type_id) {
//             return SendError400(res, EMessage.BadRequest + " please add the lottory type id");
//         }

//         listDescription.forEach(item => {
//             const { bank_id, description } = item;

//             connected.query(
//                 queries.addReportProblem,
//                 [lottory_type_id, description, record_id, bank_id],
//                 (err, result) => {
//                     if (err) throw err;
//                 }
//             );
//         });

//         return SendCreate(res, SMessage.Insert + " successful");
//     } catch (error) {
//         return SendError400(res, EMessage.BadRequest + error.message);
//     }
// };

module.exports = {
    addReport,
    // addReports,
    getAllReport,
    getOneReport,
    updateReport
}