import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "@/utils/error/app-error";

export const notFoundRouteHandler: RequestHandler = (_req, _res, next) => {
   next(new AppError("Route not found", StatusCodes.NOT_FOUND));
};
