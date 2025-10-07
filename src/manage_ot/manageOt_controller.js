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
// const add_ot = (req, res) => {
//     const { employee_id = [], start_time, end_time, ot_date, ot_type_id = 1 } = req.body;

//     const token = req.headers.authorization?.split(" ")[1];
//     if (!token) return SendError401(res, "No token provided");

//     jwt.verify(token, secretkey, (token_err, decoded) => {
//         if (token_err) {
//             return SendError401(res, EMessage.Unauthorized + " token error ");
//         }

//         try {
//             const add_by = decoded.employee_id;
//             const start = moment(start_time, "HH:mm", true);
//             const end = moment(end_time, "HH:mm", true);

//             if (!start.isValid() || !end.isValid()) {
//                 return SendError500(res, EMessage.BadRequest + " Invalid time format");
//             }
//             if (end.isSameOrBefore(start)) {
//                 return SendError500(res, EMessage.BadRequest + " End time must be greater than Start time");
//             }

//             const total_hours = parseFloat(end.diff(start, "hours", true).toFixed(2));

//             connected.query(queries.checkOtDate,
//                 [ot_date],
//                 (err, rows) => {
//                     if (err) {
//                         console.error("Error check ot_date:", err);
//                         return SendError500(res, EMessage.Server);
//                     }

//                     let record_id;
//                     if (rows.length > 0) {
//                         record_id = rows[0].record_id;

//                         connected.query(
//                             queries.update_otRecordTimes,
//                             [start.format("HH:mm:ss"), end.format("HH:mm:ss"), total_hours, record_id],
//                             (upErr) => {
//                                 if (upErr) {
//                                     console.error("Error update_otRecordTimes:", upErr);
//                                     return SendError500(res, EMessage.Server);
//                                 }
//                                 insertEmployees(record_id);
//                             }
//                         );
//                     } else {
//                         connected.query(
//                             queries.add_otRecord,
//                             [start.format("HH:mm:ss"), end.format("HH:mm:ss"), total_hours, ot_date, ot_type_id],
//                             (insertErr, result) => {
//                                 if (insertErr) {
//                                     console.error("Error add_otRecord:", insertErr);
//                                     return SendError500(res, EMessage.Server);
//                                 }
//                                 record_id = result.insertId;
//                                 insertEmployees(record_id);
//                             }
//                         );
//                     }

// function insertEmployees(record_id) {
//     // นับว่ามีคนทำ OT ในวันนั้นแล้วกี่คน
//     connected.query(queries.countEmployeesInDate,
//         [ot_date],
//         (countErr, countRows) => {
//             if (countErr) {
//                 console.error("Error countEmployeesInDate:", countErr);
//                 return SendError500(res, EMessage.Server);
//             }
//             const currentCount = countRows[0].count;

//             if (currentCount + employee_id.length > 2) {
//                 return SendError400(res, "❌ 1 วันทำ OT ได้ไม่เกิน 2 คน");
//             }

//             // Multi insert
//             const values = employee_id.map(eid => [record_id, eid, add_by, new Date()]);
//             connected.query(queries.add_otRecordDetailMulti,  // << ใช้ add_otRecordDetailMulti
//                 [values],
//                 (insErr) => {
//                     if (insErr) {
//                         console.error("Error add_otRecordDetailMulti:", insErr);
//                         return SendError500(res, EMessage.Server);
//                     }

//                     return SendCreate(res, {
//                         message: SMessage.Insert,
//                         record_id,
//                         employees: employee_id,
//                         ot_date,
//                         start_time: start.format("HH:mm:ss"),
//                         end_time: end.format("HH:mm:ss"),
//                         total_hours
//                     });
//                 }
//             );
//         }
//     );
// }
//                 }
//             );
//         } catch (error) {
//             console.error("Error calculate total_hours:", error);
//             return SendError500(res, EMessage.Server);
//         }
//     });
// };
const add_ot = (req, res) => {
    const { employee_id, ot_date, start_time, end_time, ot_type_id = 1 } = req.body;
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (err, decoded) => {
        if (err) return SendError401(res, "Invalid token");
        const add_by = decoded.employee_id;

        connected.query(queries.findRecordIdByDate, [ot_date], (err, rows) => {
            if (err) return SendError500(res, "Server error");
            let record_id = rows.length ? rows[0].record_id : null;

            // ถ้าวันนี้ยังไม่มี record → insert record ใหม่
            const insertRecordIfNeeded = (cb) => {
                if (record_id) return cb(null, record_id);

                const start = moment(start_time, "HH:mm");
                const end = moment(end_time, "HH:mm");
                const total_hours = parseFloat(end.diff(start, "hours", true).toFixed(2));

                connected.query(queries.add_otRecord, [start_time, end_time, total_hours, ot_date, ot_type_id], (err2, result) => {
                    if (err2) return cb(err2);
                    record_id = result.insertId;
                    cb(null, record_id);
                });
            };

            insertRecordIfNeeded((err3, record_id) => {
                if (err3) return SendError500(res, "Error inserting record");

                // ตรวจสอบจำนวนพนักงานก่อน insert detail
                connected.query(queries.countEmployeesInDate, [ot_date], (err4, countRows) => {
                    if (err4) return SendError500(res, "Server error count");
                    if (countRows[0].count >= 2) {
                        return SendError400(res, "ມື້ນີ້ມີພະນັກງານຄົບສອງຄົນແລ້ວ");
                    }
                    console.log("record_id:", record_id, "employee_id:", employee_id, "add_by:", add_by);


                    connected.query(queries.add_otRecordDetail, [record_id, employee_id, add_by], (err5) => {
                        if (err5) {
                            console.error("❌ add_otRecordDetail error:", err5.sqlMessage);
                            return SendError500(res, "Error inserting detail");
                        }

                        console.log("✅ OT detail inserted:", { record_id, employee_id, add_by });

                        return SendCreate(res, {
                            message: "✅ OT employee added",
                            record_id,
                            employee_id,
                            ot_date
                        });
                    });

                });
            });
        });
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

const showOtEmployee = (req, res) => {
    const { ot_date } = req.body;

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (err, decoded) => {
        if (err) return SendError401(res, "Token invalid");

        connected.query(
            queries.showOtEmployee, [ot_date, ot_date], (err, results) => {
                if (err) {
                    console.error(err);
                    return SendError500(res, "Database error");
                }
                return SendSuccess(res, results);
            }
        );
    });
};


// Remove an employee's OT assignment on a specific date
const remove_ot_assignment = (req, res) => {
    const { employee_id, ot_date } = req.body;
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return SendError401(res, "No token provided");

    jwt.verify(token, secretkey, (err) => {
        if (err) return SendError401(res, "Invalid token");

        connected.query(queries.remove_otRecordDetail, [employee_id, ot_date], (err2, result) => {
            if (err2) return SendError500(res, "Server error");
            if (result.affectedRows === 0) {
                return SendError404(res, "No record found");
            }

            return SendSuccess(res, {
                message: "✅ OT employee removed",
                employee_id,
                ot_date
            });
        });
    });
};



const clear_assignment_employee = (req, res) => {
    const { id, employee_id } = req.body;

    if (!id) {
        return SendError400(res, "❌ id is required");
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
                queries.clearAssignmentEmployee,
                [employee_id || null, updated_by, id], // ถ้า employee_id ไม่มี → NULL
                (err, result) => {
                    if (err) {
                        console.error("Error updateAssignmentEmployee:", err);
                        return SendError500(res, EMessage.Server + " server error");
                    }

                    if (result.affectedRows === 0) {
                        return SendError404(res, "❌ Assignment not found");
                    }

                    return SendSuccess(res, {
                        message: employee_id
                            ? `✅ Employee updated to ID ${employee_id}`
                            : "✅ Employee cleared from assignment",
                        id,
                        updated_by,
                    });
                }
            );
        } catch (error) {
            console.error("Error update_assignment_employee:", error);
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
    showOtEmployee,

    remove_ot_assignment,

    clear_assignment_employee

}