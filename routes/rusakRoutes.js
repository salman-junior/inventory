import express from "express";

import {
    createRusak,
    getAllRusak,
    getRusakById,
    editRusak,
    deleteRusak
} from "../controllers/rusakController.js";

import authorize from "../middleware/roleMiddleware.js";
import authenticate from "../middleware/authMiddleware.js";

const rusakRoutes = express.Router();


// GET semua barang rusak
rusakRoutes.get(
    "/",
    authenticate,
    getAllRusak
);


// GET barang rusak berdasarkan ID
rusakRoutes.get(
    "/:id",
    authenticate,
    getRusakById
);


// CREATE barang rusak
rusakRoutes.post(
    "/",
    authenticate,
    authorize("admin"),
    createRusak
);


// UPDATE barang rusak
rusakRoutes.put(
    "/:id",
    authenticate,
    authorize("admin"),
    editRusak
);


// DELETE barang rusak
rusakRoutes.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    deleteRusak
);


export default rusakRoutes;