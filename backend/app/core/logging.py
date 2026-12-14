import json
import logging
import os
import time
import uuid

from fastapi.responses import JSONResponse

log = logging.getLogger("naseej")
log.setLevel(os.getenv("LOG_LEVEL", "INFO"))
log.addHandler(logging.StreamHandler())


def failure(req, status, msg):
    return JSONResponse(
        {"error": {"code": str(status), "message": msg, "request_id": req.state.rid}},
        status_code=status,
    )


async def trace(req, call_next):
    req.state.rid = uuid.uuid4().hex
    start = time.monotonic()
    try:
        if (
            req.method not in ("GET", "OPTIONS", "HEAD")
            and req.headers.get("x-requested-with") != "naseej"
        ):
            response = failure(req, 403, "Missing request header")
        else:
            response = await call_next(req)
    except Exception as exc:  # noqa: BLE001 - sanitize unhandled request failures
        if os.getenv("SENTRY_DSN"):
            import sentry_sdk

            sentry_sdk.set_tag("request_id", req.state.rid)
            sentry_sdk.capture_exception(exc)
        response = failure(req, 500, "Unexpected server error")
    response.headers["X-Request-ID"] = req.state.rid
    status = response.status_code
    log.log(
        logging.ERROR
        if status >= 500
        else logging.WARNING
        if status >= 400
        else logging.INFO,
        json.dumps(
            {
                "request_id": req.state.rid,
                "method": req.method,
                "path": getattr(req.scope.get("route"), "path", "unknown"),
                "status": status,
                "duration_ms": round((time.monotonic() - start) * 1000),
                "user_id": req.scope.get("session", {}).get("id"),
            }
        ),
    )
    return response
