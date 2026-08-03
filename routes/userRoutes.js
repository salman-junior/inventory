import express from "express";
import {
    getAllUser,
    editUser,
    deleteUser,
    getUserById
} from "../controllers/userControllers.js";

import authorize from "../middleware/roleMiddleware.js";
import authenticate from "../middleware/authMiddleware.js";

const userRouter = express.Router();


userRouter.get("/", 
    authenticate,
    authorize("admin"),
    getAllUser);

userRouter.get(
    "/:id",
    authenticate,
    authorize("admin"),
    getUserById
);

userRouter.put(
    "/:id",
    authenticate,
    authorize("admin"),
    editUser
);

userRouter.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    deleteUser
);

export default userRouter;