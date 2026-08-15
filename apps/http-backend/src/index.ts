import express from "express";
import cookieParser from "cookie-parser";
import { config } from "dotenv";
import path from "path";

config({ path: path.resolve(__dirname, "../.env") });
import authRouter from "./routes/authRoutes";
import roomRouter from "./routes/roomRoutes";
import contentRouter from "./routes/contentRouter";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/room" , roomRouter);
app.use("/api/v1/content", contentRouter);

const PORT = process.env.PORT || "3001";

app.listen(parseInt(PORT), () => {
  console.log(`Server is running on port ${PORT}`);
});
