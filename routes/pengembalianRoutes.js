import express from "express";
import {
    createPengembalian,
    getAllPengembalian,
    getPengembalianById,
    deletePengembalian
} from "../controllers/pengembalianController.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const pengembalianRouter = express.Router();

pengembalianRouter.post(
    "/",
    authenticate,
    createPengembalian
);
pengembalianRouter.get(
    "/",
    authenticate,
    authorize("admin"),
    getAllPengembalian
);
pengembalianRouter.get(
    "/:id",
    authenticate,
    getPengembalianById
);
pengembalianRouter.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    deletePengembalian
);

export default pengembalianRouter;