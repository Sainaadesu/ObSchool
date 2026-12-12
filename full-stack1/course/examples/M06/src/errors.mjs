export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorEnvelope(code, message) {
  return {
    success: false,
    data: null,
    error: { code, message },
    pagination: null,
  };
}

function publicError(error) {
  if (error instanceof AppError) return error;
  if (error.type === "entity.too.large") {
    return new AppError(413, "BODY_TOO_LARGE", "JSON бие 1 KiB-ээс их байна.");
  }
  if (error.type === "entity.parse.failed") {
    return new AppError(400, "INVALID_JSON", "JSON бичлэг буруу байна.");
  }
  if (error.status === 415) {
    return new AppError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Дэмжихгүй агуулгын формат.",
    );
  }
  return new AppError(
    500,
    "INTERNAL_ERROR",
    "Сервер хүсэлтийг гүйцэтгэж чадсангүй.",
  );
}

export function errorHandler(log) {
  return (error, req, res, next) => {
    if (res.headersSent) return next(error);
    const safe = publicError(error);
    log({
      event: "request_failed",
      requestId: res.locals.requestId,
      method: req.method,
      route: req.route?.path ?? "unmatched",
      status: safe.status,
      code: safe.code,
      errorType: error.name,
    });
    return res.status(safe.status).json(errorEnvelope(safe.code, safe.message));
  };
}
