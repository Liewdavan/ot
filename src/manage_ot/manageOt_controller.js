// auth_user_controller.js
const { SECRETKEY } = require("../../config/config.js");
const secretkey = SECRETKEY;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const queries = require("./manageOt_query.js")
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

            // Check if an OT record already exists for this employee and date
            connected.query(
                queries.findRecordIdByEmployeeAndDate,
                [ot_date, employee_id],
                (findErr, findRows) => {
                    if (findErr) {
                        console.error("Error findRecordIdByEmployeeAndDate:", findErr);
                        return SendError500(res, EMessage.Server + " server error");
                    }

                    const existing = Array.isArray(findRows) && findRows.length ? findRows[0].record_id : null;

                    if (existing) {
                        // Update existing record times
                        connected.query(
                            queries.update_otRecordTimes,
                            [start.format("HH:mm:ss"), end.format("HH:mm:ss"), total_hours, existing],
                            (upErr) => {
                                if (upErr) {
                                    console.error("Error update_otRecordTimes:", upErr);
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

                                        return SendSuccess(res, {
                                            message: SMessage.Update,
                                            record_id: existing,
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
                    } else {
                        // Insert new record and detail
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
                    }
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

    jwt.verify(token, secretkey, (token_err) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }

        connected.query(queries.summarySql, [year, month], (err, summaryRows) => {
            if (err) { /* handle DB error */ }

            connected.query(queries.detailSql, [year, month], (err2, detailRows) => {
                if (err2) { /* handle DB error */ }

                // group details by employee_id
                const detailsByEmp = detailRows.reduce((acc, row) => {
                    const id = row.employee_id;
                    if (!acc[id]) acc[id] = [];
                    acc[id].push({
                        ot_date: row.ot_date,
                        ot_time: row.ot_time,
                        total_hours_each_day: row.total_hours_each_day
                    });
                    return acc;
                }, {});

                const result = summaryRows.map(s => ({
                    employee_id: s.employee_id,
                    full_name: s.full_name,
                    role_id: s.role_id,
                    role_name: s.role_name,
                    total_days_in_month: s.total_days_in_month,
                    total_hours_in_month: s.total_hours_in_month,
                    ot_details: detailsByEmp[s.employee_id] || []
                }));

                // send response
                return SendSuccess(res, { monthly_summary: result });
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
const viewOTByEmpId = (req, res) => {
    const { employee_id } = req.body;
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err, decoded) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }

        connected.query(queries.viewOTByEmpId, [employee_id], (err, results) => {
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


// Remove an employee's OT assignment on a specific date
const remove_ot_assignment = (req, res) => {
    const { employee_id, ot_date } = req.body;

    if (!employee_id || !ot_date) {
        return SendError400(res, "employee_id and ot_date are required");
    }

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error");
        }

        connected.query(
            queries.deleteOtDetailByEmpAndDate,
            [ot_date, employee_id],
            (err) => {
                if (err) {
                    console.error("Error deleteOtDetailByEmpAndDate:", err);
                    return SendError500(res, EMessage.Server + " server error");
                }

                // Cleanup orphan records for that date
                connected.query(
                    queries.deleteOrphanRecordsByDate,
                    [ot_date],
                    (err2) => {
                        if (err2) {
                            console.error("Error deleteOrphanRecordsByDate:", err2);
                            return SendError500(res, EMessage.Server + " server error");
                        }

                        return SendSuccess(res, { message: SMessage.Delete });
                    }
                );
            }
        );
    });
};


const clear_assignment_employee = (req, res) => {
    const { employee_id } = req.body;

    if (!employee_id) {
        return SendError500(res, EMessage.BadRequest + "❌ employee_id is required");
    }

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (token_err, decoded) => {
        if (token_err) {
            return SendError401(res, EMessage.Unauthorized + " token error ");
        }

        try {
            const updated_by = decoded.employee_id;

            connected.query(
                queries.clearAssignmentEmployee, // DELETE หรือ UPDATE ให้ employee_id = NULL
                [employee_id],
                (err, result) => {
                    if (err) {
                        console.error("Error clearAssignmentEmployee:", err);
                        return SendError500(res, EMessage.Server + " server error");
                    }

                    if (result.affectedRows === 0) {
                        return SendError500(res, EMessage.NotFound + " assignment not found");
                    }

                    return SendCreate(res, {
                        message: "✅ Employee cleared from assignment",
                        employee_id,
                        updated_by,
                    });
                }
            );
        } catch (error) {
            console.error("Error clear_assignment_employee:", error);
            return SendError500(res, EMessage.Server);
        }
    });
};





module.exports = {
    add_ot,
    getEmployeeOTByYear,
    sumEmployeeOt,
    dropdownEmployees,
    reportOtHours,
    viewOTByEmpId,

    remove_ot_assignment,

    clear_assignment_employee

}