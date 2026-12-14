import { init, captureException } from "@sentry/react";
if (import.meta.env.VITE_SENTRY_DSN)
  init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    beforeSend(event) {
      delete event.request;
      delete event.user;
      delete event.breadcrumbs;
      delete event.extra;
      if (event.exception?.values)
        for (const e of event.exception.values) e.value = "Application failure";
      return {
        type: event.type,
        event_id: event.event_id,
        timestamp: event.timestamp,
        platform: "javascript",
        message: "Application failure",
        tags: { request_id: event.tags?.request_id },
        level: "error",
      };
    },
  });
export function report(id: string) {
  if (import.meta.env.VITE_SENTRY_DSN)
    captureException(new Error("Server error"), { tags: { request_id: id } });
}
