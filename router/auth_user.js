//call express function
const { Router } = require('express');
//set router
const router = Router();
const { verifyToken, VerifyPermission, upload } = require('../middleware/verify.js')


const auth_user_controller = require('../src/auth_user/auth_user_controller.js');
router.post('/login/user', auth_user_controller.loginUser);//for all user
router.post('/register/user', auth_user_controller.register_user); //for admin, Super Admin
router.post('/add/user', verifyToken, VerifyPermission(["superAdmin", "admin"]),auth_user_controller.addUser); // for admin, Super Admin
router.put('/update/user', verifyToken, VerifyPermission(["superAdmin", "admin"]), auth_user_controller.updateUser);
router.put('/update/user/password', verifyToken, auth_user_controller.updateUserPassword);

router.delete('/delete/users', verifyToken, VerifyPermission(["superAdmin","admin"]), auth_user_controller.deleteUsers);
router.post('/search/employee', verifyToken, VerifyPermission(["superAdmin", "admin"]), auth_user_controller.searchUser);
router.post('/getAll/employee', verifyToken, VerifyPermission(["superAdmin", "admin"]), auth_user_controller.getAllUser);
router.post('/getOne/employee', verifyToken, auth_user_controller.getOneUser);
router.put("/upload/image", upload.single('image'), verifyToken, auth_user_controller.upload_image);



//export route to  server file
module.exports = router;