import type { NextFunction, Request, Response } from "express";

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = new HttpError(404, `Route ${req.originalUrl} not found`);
  next(error);
};

export const errorHandler = (error: Error | HttpError, req: Request, res: Response, _next: NextFunction) => {
  const status = error instanceof HttpError ? error.status : 500;
  const message = error.message || "Internal Server Error";
  const details = error instanceof HttpError ? error.details : undefined;

  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.error(error);
  }

  res.status(status).json({
    status,
    message,
    details,
  });
};
