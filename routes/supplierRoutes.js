import express from "express";
import {createSupplier, getAllSupplier, editSupplierById, deleteSupplierById} from "../controllers/supplierControllers.js";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const supplierRoutes = express.Router();

supplierRoutes.post("/", authenticate,
    authorize("admin"),
    createSupplier);

supplierRoutes.get("/",
    authenticate,
     getAllSupplier);

supplierRoutes.put("/:id",
    authenticate, 
    editSupplierById);

supplierRoutes.delete("/:id", 
    authenticate,
     authorize("admin"),
    deleteSupplierById);

export default supplierRoutes;