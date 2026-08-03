import express from  "express";
// import { configDotenv } from "dotenv";
import "dotenv/config";
import cors from    "cors"

//import route
import userRouter from "./routes/userRoutes.js" 
import barangRouter from "./routes/barangRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import authRouter from "./routes/authRoutes.js";
import peminjamanRoutes from "./routes/peminjamanRoute.js";
import pengembalianRouter from "./routes/pengembalianRoutes.js";
import rusakRoutes from "./routes/rusakRoutes.js";

// configDotenv();

const app = express();
app.use(express.json())
app.use(cors());
// const userRouter = router;
const port = process.env.PORT;

//api
app.use("/api/users", userRouter);
app.use("/api/barang", barangRouter);
app.use("/api/supplier", supplierRoutes);
app.use("/api/auth", authRouter);
app.use("/api/peminjaman", peminjamanRoutes);
app.use("/api/pengembalian", pengembalianRouter);
app.use("/api/rusak", rusakRoutes);

app.listen(port, () => {
    console.log(`server running on http://localhost:${port}`);
} )

