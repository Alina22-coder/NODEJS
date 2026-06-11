/* eslint-disable no-console */

import type { NextFunction, Request, Response } from "express";
import express from "express";
import mongoose from "mongoose";

import { config } from "./configs/config";
import { ApiError } from "./errors/api.error";
import { apiRouter } from "./routers/api.router";
import { cronRunner } from "./crons";

import { swaggerDocument, swaggerUI } from "./configs/swagger.config";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/docs", swaggerUI.serve, swaggerUI.setup(swaggerDocument));

app.use("/", apiRouter);

app.use((err: ApiError, req: Request, res: Response, next: NextFunction) => {
    const status = err.status || 500;
    const message = err.message ?? "Something went wrong";
    res.status(status).json({ status, message });
});
process.on("uncaughtException", (err) => {
    console.log("uncaughtException", err);
    process.exit(1);
});

const dbConnection = async () => {
    let dbCon = false;

    while (!dbCon) {
        try {
            console.log("DB Connection Connected");
            await mongoose.connect(config.MONGODB_URI!);
            dbCon = true;
            console.log("MongoDB Connection Connected +++++++++++");
        } catch (e: any) {
            console.error("MongoDB Connection Error: ", e.message);
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
};

const start = async () => {
    try {
        await dbConnection();
        app.listen(config.PORT, async () => {
            console.log(`Listening on port ${config.PORT}`);
            await cronRunner();
        });
    } catch (e: any) {
        console.error("MongoDB Connection Error: ", e.message);
    }
};

start().catch((e) => {
    console.error("Fatal error:", e);
});
