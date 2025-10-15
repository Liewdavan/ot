
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const port = 7878;
const connection = require('./connection/connection.js');
const path = require("path");
// const fs = require("fs");
// const https = require("https");

const router_authUser = require('./router/auth_user')
const router_manage_ot = require('./router/manage_ot.js')
const router_master_data = require('./router/master_data.js')


const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/profile', express.static(path.join(__dirname, 'uploads')));
app.use(cors());
app.use(helmet());
app.use(bodyParser.json({ extended: true }))
app.use(bodyParser.urlencoded({ extended: true, limit: "500mb", parameterLimit: 500 }))
app.use("/api/upload", express.static("asstes"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// router
app.use("/authUser", router_authUser);
app.use("/manageOt", router_manage_ot);
app.use("/masterdata", router_master_data);


app.listen(port, () => console.log(`✅ app listen on port ${port}`));