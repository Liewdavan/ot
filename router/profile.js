//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission, upload } = require('../middleware/verify.js')

const employee_controller = require('../src/employees/employee_controller.js')
router.put('/update/employee', verifyToken, VerifyPermission(["superAdmin", "admin"]), employee_controller.updateEmployee);
router.put('/update/employee/profile', verifyToken, employee_controller.updateEmployee);



//export route to  server file
module.exports = router;