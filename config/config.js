require("dotenv").config();

module.exports = {
    port: 7878,
    db: {
        host: process.env.HOST_DATABASE,
        user: process.env.USERNAME_DATABASE,
        password: process.env.PASSWORD,
        database: process.env.DATABASE_NAME,
        port: process.env.PORT_DATABASE,
    },
    secretKey: process.env.SCREATKEY 
};
