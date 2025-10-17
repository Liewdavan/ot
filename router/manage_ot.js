//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission, upload } = require('../middleware/verify.js')

const manageOt_controller = require('../src/manage_ot/manageOt_controller.js');
router.post('/add/ot', verifyToken, manageOt_controller.add_ot);
router.post('/get/EmployeeOTByYear', verifyToken, manageOt_controller.getEmployeeOTByYear);
router.post('/get/sumEmployeeOt', verifyToken, manageOt_controller.sumEmployeeOt);
router.post('/show/ot/employee', verifyToken, manageOt_controller.showOtEmployee);

router.get('/dropdown/employees', verifyToken, manageOt_controller.dropdownEmployees);
router.get('/dropdown/gender', verifyToken, manageOt_controller.dropdownGender);


router.post('/remove/assignment', verifyToken, manageOt_controller.remove_ot_assignment);

router.put('/assignment/employee', verifyToken, manageOt_controller.clear_assignment_employee);





//export route to  server file
module.exports = router;