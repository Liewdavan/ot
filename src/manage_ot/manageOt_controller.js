// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./manageOt_query.js")
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")
const dayjs = require("dayjs");

// add 2 tbl for record the OT of employee
const moment = require("moment");

const add_ot = (req, res) => {
    const {
        start_time,   // ✅ จะเป็น "HH:mm"
        end_time,     // ✅ จะเป็น "HH:mm"
        ot_date,      // ✅ จะเป็น "YYYY-MM-DD"
        lottory_type_id
    } = req.body;

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err, decoded) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error ");
        }

        try {
            const employee_id = decoded.employee_id;
            const add_by = decoded.employee_id;

            // ✅ รวมวันที่กับเวลา
            const start = moment(`${ot_date} ${start_time}`, "YYYY-MM-DD HH:mm", true);
            const end = moment(`${ot_date} ${end_time}`, "YYYY-MM-DD HH:mm", true);

            if (!start.isValid() || !end.isValid()) {
                return SendError500(res, EMessage.BadRequest + "❌ Invalid datetime format");
            }
            if (end.isSameOrBefore(start)) {
                return SendError500(res, EMessage.BadRequest + "❌ End time must be greater than Start time");
            }

            // ✅ คำนวณชั่วโมง
            const total_hours = parseFloat(end.diff(start, "hours", true).toFixed(2));

            // ✅ insert tbl_records
            connected.query(
                queries.add_otRecord,
                [start.format("YYYY-MM-DD HH:mm:ss"), end.format("YYYY-MM-DD HH:mm:ss"), total_hours, ot_date, lottory_type_id],
                (err, result) => {
                    if (err) {
                        console.error("Error add_otRecord:", err);
                        return SendError500(res, EMessage.Server + "server error");
                    }

                    const record_id = result.insertId;

                    // ✅ insert tbl_ot_records_detail
                    connected.query(
                        queries.add_otRecordDetail,
                        [record_id, employee_id, add_by],
                        (err2) => {
                            if (err2) {
                                console.error("Error add_otRecordDetail:", err2);
                                return SendError500(res, EMessage.Server + "server error");
                            }

                            connected.query(
                                queries.getUserById,
                                [employee_id],
                                (err3, empResult) => {
                                    if (err3) {
                                        console.error("Error get employee:", err3);
                                        return SendError500(res, EMessage.Server + "server error");
                                    }
                                    const employee_name =
                                        empResult.length > 0
                                            ? `${empResult[0].first_name} ${empResult[0].last_name || ""}`.trim()
                                            : "Unknown";

                                    return SendCreate(res, {
                                        message: SMessage.Insert,
                                        record_id,
                                        start_time,
                                        end_time,
                                        ot_date,
                                        total_hours,
                                        employee_id,
                                        employee_name
                                    });
                                }
                            );
                        }
                    );
                }
            );
        } catch (error) {
            console.error("Error calculate total_hours:", error);
            return SendError500(res, EMessage.Server);
        }
    });
};



module.exports = {
    add_ot
}