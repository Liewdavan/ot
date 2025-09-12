// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./manageOt_query.js").default
const connected = require("../../connection/connection.js");
const { EMessage, SMessage, Role, StatusOrder } = require("../../service/message.js")
const { SendError400, SendCreate, SendSuccess, SendAlready, SendError401, SendError404, SendError500 } = require("../../service/response.js")
const moment = require("moment");

// add 2 tbl for record the OT of employee

const add_ot = (req, res) => {
    const {
        employee_id,
        start_time, // format: "HH:mm"
        end_time,   // format: "HH:mm"
        ot_date,    // format: "YYYY-MM-DD"
        ot_type_id = 1,
    } = req.body;

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err, decoded) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error ");
        }

        try {
            const add_by = decoded.employee_id;

            // use moment for fix the times
            const start = moment(start_time, "HH:mm", true);
            const end = moment(end_time, "HH:mm", true);

            if (!start.isValid() || !end.isValid()) {
                return SendError500(res, EMessage.BadRequest + "❌ Invalid time format");
            }
            if (end.isSameOrBefore(start)) {
                return SendError500(res, EMessage.BadRequest + "❌ End time must be greater than Start time");
            }

            const total_hours = parseFloat(end.diff(start, "hours", true).toFixed(2));

            connected.query(
                queries.add_otRecord,
                [start.format("HH:mm:ss"), end.format("HH:mm:ss"), total_hours, ot_date, ot_type_id],
                (err, result) => {
                    if (err) {
                        console.error("Error add_otRecord:", err);
                        return SendError500(res, EMessage.Server + " server error");
                    }

                    const record_id = result.insertId;

                    connected.query(
                        queries.add_otRecordDetail,
                        [record_id, employee_id, add_by],
                        (err2) => {
                            if (err2) {
                                console.error("Error add_otRecordDetail:", err2);
                                return SendError500(res, EMessage.Server + " server error");
                            }

                            connected.query(
                                queries.getUserById,
                                [employee_id],
                                (err3, empResult) => {
                                    if (err3) {
                                        console.error("Error get employee:", err3);
                                        return SendError500(res, EMessage.Server + " server error");
                                    }
                                    const employee_name =
                                        empResult.length > 0
                                            ? `${empResult[0].first_name} ${empResult[0].last_name || ""}`.trim()
                                            : "Unknown";

                                    return SendCreate(res, {
                                        message: SMessage.Insert,
                                        record_id,
                                        start_time: start.format("HH:mm:ss"),
                                        end_time: end.format("HH:mm:ss"),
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

const getEmployeeOTByYear = (req, res) => {
    const { employee_id, year } = req.body;
    if (!employee_id || !year) return SendError400(res, "Employee ID and year are required");

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (err, decoded) => {
        if (err) return SendError401(res, "Token invalid");

        connected.query(
            queries.getEmployeeOTByYear,
            [employee_id, year],
            (err2, results) => {
                if (err2) {
                    console.error(err2);
                    return SendError500(res, "Database error");
                }
                return SendSuccess(res, results[0]);
            }
        );
    });
};
const sumEmployeeOt = (req, res) => {
    const { year, month } = req.body;
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err, decoded) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }

        connected.query(queries.EmployeeOTByMonth, [year, month], (err, results) => {
            if (err) {
                console.error("DB error:", err);
                return SendError500(res, "Database error");
            }
            const daily_records = results[0] || [];
            const monthly_summary = results[1] || [];

            if (!daily_records.length && !monthly_summary.length) {
                return SendError404(res, EMessage.NotFound + " this month");
            }

            return SendSuccess(res, {
                daily_records,
                monthly_summary,
            });
        });
    });
};
const dropdownEmployees = (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");
    jwt.verify(token, secretkey, (err) => {
        if (err) return SendError401(res, "Token invalid");
        connected.query(queries.dropdownEmployees, (qErr, results) => {
            if (qErr) {
                console.error(qErr);
                return SendError500(res, "Database error");
            }
            return SendSuccess(res, results);
        });
    });
};

const reportOtHours = (req, res) => {
    const { ot_date, ot_date_end } = req.body;

    if (!ot_date || !ot_date_end) {
        return SendError400(res, "OT date and OT date end are required");
    }

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (err) => {
        if (err) return SendError401(res, "Token invalid");

        connected.query(queries.reportOtHours, [ot_date, ot_date_end], (qErr, results) => {
            if (qErr) {
                console.error(qErr);
                return SendError500(res, "Database error");
            }
            return SendSuccess(res, results);
        });
    });
}




module.exports = {
    add_ot,
    getEmployeeOTByYear,
    sumEmployeeOt,
    dropdownEmployees,
    reportOtHours
}