const express = require('express')
const router = express.Router()
const {body} = require("express-validator")
const userController = require('../controllers/user.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const blackListTokenModel = require('../models/blacklistToken.model')
router.post('/register',[body('email').isEmail().withMessage("Invalid Email"),
    body('fullname.firstname').isLength({min:3}).withMessage("First name must be atleast 3 characters long"),
    body('password').isLength({min:6}).withMessage('Password must be atleast 6 characters long')
],userController.registerUser
)

router.post('/login',[
    body('email').isEmail().withMessage("Invalid Email"),
    body('password').isLength({min:6}).withMessage('Password must be atleast 6 characters long')
],userController.loginUser)

router.get('/profile', authMiddleware.authUser,userController.getUserProfile)
router.get('/logout', authMiddleware.authUser, (req, res) => {
    res.clearCookie('token'); // Clear the token cookie
    res.status(200).json({ message: 'Logged out successfully' });
});
module.exports = router;