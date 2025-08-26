require("dotenv").config();

module.exports = {
    SECRETKEY: process.env.SCREATKEY || "OT@systems01",
    PORT: process.env.PORT,
    db: {
        host: process.env.HOST_DATABASE,
        user: process.env.USERNAME_DATABASE,
        password: process.env.PASSWORD,
        port: process.env.PORT_DATABASE,
        database: process.env.DATABASE_NAME,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    },
};
