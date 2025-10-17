//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission, upload } = require('../middleware/verify.js')

const employee_controller = require('../src/employees/employee_controller.js');
const { verify } = require('jsonwebtoken');

router.post('/add/employee', verifyToken, VerifyPermission(["superAdmin", "admin"]), employee_controller.addEmployee);
router.put('/update/employee', verifyToken, VerifyPermission(["superAdmin", "admin"]), employee_controller.updateEmployeeAmin);
router.post('/getAll/employee', verifyToken, employee_controller.getAllEmployees);



router.put('/update/employee/profile', verifyToken, employee_controller.updateEmployee);
router.put('/update/employee/address', verifyToken, employee_controller.updateEmployeeAddress);
router.post('/dropdown/village/one', verifyToken, employee_controller.dropDownOneAddress)
router.post('/dropdown/village/all', verifyToken, employee_controller.dropDownAllAddress)
router.post('/dropdown/role/all', verifyToken, employee_controller.dropDownAllRole)


// add report
const report_controller = require("../src/report_problem/report_controller.js")
router.post('/add/report', verifyToken, report_controller.addReport);
router.post('/getAll/report', verifyToken, report_controller.getAllReport);
router.post('/getOne/report', verifyToken, report_controller.getOneReport)
router.put('/update/report', verifyToken, report_controller.updateReport)
router.delete('/delete/report', verifyToken, report_controller.deleteReport)
//lottory
router.post('/lottory/getAll', verifyToken,report_controller.getAllLottory)

const Permission = require("../src/permission/permission")
router.post('/getAll/permission', verifyToken, Permission.getAllPermission);


//  sum ot hours in the month
const manageOt_controller = require('../src/manage_ot/manageOt_controller.js');
router.post('/report/otHours', verifyToken, manageOt_controller.reportOtHours);
//export route to  server file

// bank service
const addBankServiceController = require('../src/bank_service/bank_service_controller')
router.post('/add/bankService', verifyToken, VerifyPermission(["superAdmin", "admin"]),addBankServiceController.addBankService )
router.post('/getAll/bankService', verifyToken,addBankServiceController.getAllBankService )
router.put('/update/bankService', verifyToken, VerifyPermission(["superAdmin", "admin"]),addBankServiceController.updateBankService )
router.delete('/delete/bankService', verifyToken, VerifyPermission(["superAdmin", "admin"]),addBankServiceController.deleteBankService )
router.put('/update/bankStatus', verifyToken, VerifyPermission(["superAdmin", "admin"]),addBankServiceController.updateBankStatus )






module.exports = router;