require("dotenv").config({ quiet: true });

console.log("DATABASE_URL set:", Boolean(process.env.DATABASE_URL));
console.log("JWT_SECRET length:", (process.env.JWT_SECRET || "").length);
console.log("CLIENT_URL set:", Boolean(process.env.CLIENT_URL));
