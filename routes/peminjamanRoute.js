import express from "express";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { createPeminjaman,
    getAllPeminjaman,
    getPeminjamanById,
    deletePeminjaman
 } from "../controllers/peminjamanController.js";

const peminjamanRoutes = express.Router();
peminjamanRoutes.post(
    "/",
    authenticate,
    createPeminjaman
);
peminjamanRoutes.get(
    "/",
    authenticate,
    getAllPeminjaman
);
peminjamanRoutes.get(
    "/:id",
    authenticate,
    getPeminjamanById
);
peminjamanRoutes.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    deletePeminjaman
);
export default peminjamanRoutes;