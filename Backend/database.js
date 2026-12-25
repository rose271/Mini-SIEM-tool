//Establish a connection between the node.js backend and the mysql database
// Import dotenv package ; this package is used to help node.js to read information from the env file.
// Import mysql2 package ; this package is used to help node.js to connect with mysql database.
//promise gives you a cleaner way to handle operations that take time.

// Load environment variables
require('dotenv').config();

// Import MySQL
const mysql = require('mysql2/promise');

// Create connection pool 
// Create a connection pool to the mysql database ; this allows multiple connections to be made to the database at once, improving performance and scalability.
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log('MySQL connected successfully!');

        connection.release();
    } catch (error) {
        console.log('Database connection failed:', error.message);
    }
}

testConnection();

// Export pool for other files
module.exports = pool;
