// require("dotenv").config();

// module.exports = {
//     SECRETKEY: process.env.SCREATKEY || "OT@systems01",
//     PORT: process.env.PORT,
//     db: {
//         host: process.env.HOST_DATABASE || "128.199.85.114",
//         user: process.env.USERNAME_DATABASE || "root",
//         password: process.env.PASSWORD || "RootPass123!",
//         port: process.env.PORT_DATABASE || "3307",
//         database: process.env.DATABASE_NAME || "ot_system",
//         waitForConnections: true,
//         connectionLimit: 10,
//         queueLimit: 0,
//     },
// };
require("dotenv").config();

module.exports = {
    SECRETKEY: process.env.SCREATKEY ,
    PORT: process.env.PORT,
    db: {
        host: process.env.HOST_DATABASE  ,
        user: process.env.USERNAME_DATABASE ,
        password: process.env.PASSWORD ,
        port: process.env.PORT_DATABASE ,
        database: process.env.DATABASE_NAME,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    },
};

