import express from "express";
import { getPublicSummary } from "../controllers/public.controller.js";

const publicRouter = express.Router();

publicRouter.get("/summary", getPublicSummary);

export default publicRouter;
