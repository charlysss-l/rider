const pool = require("../config/db");

async function notify(io, userId, title, message, type = "general"){
    const result = await pool.query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
         [userId, title, message, type]
    );

    const notification = result.rows[0];

    if (io && io.notifyUser) {
        io.notifyUser(userId, "new_notification", notification);
    }

    return notification;
}

module.exports = notify;
