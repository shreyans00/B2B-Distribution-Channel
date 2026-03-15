import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  env: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "dev_jwt_secret_change_me",
  cookie: {
    name: process.env.COOKIE_NAME || "dc_session",
    secure: (process.env.COOKIE_SECURE || "false") === "true",
    sameSite: (process.env.COOKIE_SAMESITE as "lax" | "strict" | "none") || "lax",
  },
  mysql: {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: parseInt(process.env.MYSQL_PORT || "49739", 10),
    user: process.env.MYSQL_USER || "appuser",
    password: process.env.MYSQL_PASSWORD || "Abcd@1234",
    database: process.env.MYSQL_DATABASE || "distribution_db",
  },
  redis: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
  },
  urls: {
    app: process.env.APP_URL || "http://localhost:4000",
    client: process.env.CLIENT_URL || "http://localhost:5173",
  },
  uploadsDir: process.env.UPLOAD_DIR || "public/uploads",
} as const;


