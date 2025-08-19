//call express function
const { Router } = require('express');
//set router
const router = Router();
const auth_user_controller = require('../src/auth_user/auth_user_controller.js');
router.post('/loginUser', auth_user_controller.loginUser);

//export route to  server file
module.exports = router;