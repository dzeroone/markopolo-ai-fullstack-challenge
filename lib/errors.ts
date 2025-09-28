import createError from "@fastify/error";

export const RequestError = createError("FST_REQ_ERROR", "%s")
export const ServerError = createError("FST_SERVR_ERROR", "%s")
export const RetriableError = createError("FST_RETRIBABLE_ERROR", "%s")