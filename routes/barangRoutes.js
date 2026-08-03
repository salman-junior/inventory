import express from "express";
import { createBarang, deleteBarang, getBarangById, getAllBarang, editBarangById} from "../controllers/barangControllers.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const barangRouter = express.Router();

barangRouter.post("/",
    authenticate,
    authorize("admin"),
    createBarang);

barangRouter.delete("/:id",
    authenticate,
    authorize("admin"),
    deleteBarang);

barangRouter.get("/:id", 
    authenticate,
    getBarangById);

barangRouter.get("/",
    authenticate,
    getAllBarang);

barangRouter.put("/:id", 
    authenticate,
    authorize("admin"),
    editBarangById);
export default barangRouter;