import express from "express";
import * as userController from "../controllers/user.controller.js";
import { authenticateJWT } from "../middleware/auth.middleware.js";

const router = express.Router();

// Protect ALL routes
router.use(authenticateJWT);

router.post("/users", userController.create);
router.get("/users", userController.getAll);
router.get("/users/export", userController.exportUsers);
router.get("/users/graph", userController.graph);

export default router;