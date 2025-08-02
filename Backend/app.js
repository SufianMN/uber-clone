const express = require("express")
const app = express()
const cookieParser = require('cookie-parser')
//const dotenv = require('dotenv')
//dotenv.config()
require("dotenv").config();
const cors = require('cors')
app.use(cors())
const connectToDb = require('./db/db')
connectToDb()
const userRoutes = require('./routes/user.routes')
const captainRoutes = require('./routes/captain.routes')
const mapsRoutes = require('./routes/maps.routes')
const rideRoutes = require('./routes/ride.routes')

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use('/users', userRoutes);
app.use('/captains', captainRoutes);
app.get('/',(req,res)=>{
    res.send("Hello World")
})

app.use('/maps', mapsRoutes);
app.use('/rides',rideRoutes)
module.exports=app;