//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission } = require('../middleware/verify.js')


const auth_user_controller = require('../src/auth_user/auth_user_controller.js');
router.post('/loginUser', auth_user_controller.loginUser);
router.post('/add/employee', verifyToken, auth_user_controller.addEmployee);

//export route to  server file
module.exports = router;