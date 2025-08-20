//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission } = require('../middleware/verify.js')


const auth_user_controller = require('../src/auth_user/auth_user_controller.js');
router.post('/login/user', auth_user_controller.loginUser);
router.post('/register/user', auth_user_controller.register_user);
router.post('/add/employee', verifyToken, auth_user_controller.addEmployee);
router.put('/update/employee', verifyToken, auth_user_controller.updateUser);
router.delete('/delete/employee', verifyToken, auth_user_controller.deleteUser);

//export route to  server file
module.exports = router;