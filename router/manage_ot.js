//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission, upload } = require('../middleware/verify.js')

const manageOt_controller = require('../src/manage_ot/manageOt_controller.js');
router.post('/add/ot', verifyToken,manageOt_controller.add_ot);
router.post('/get/EmployeeOTByYear', verifyToken,manageOt_controller.getEmployeeOTByYear);
router.post('/get/sumEmployeeOt', verifyToken,manageOt_controller.sumEmployeeOt);




//export route to  server file
module.exports = router;