import { report } from "../../app/report";
import { useQuery } from "@tanstack/react-query";
import type { Params } from "../lib/weave";
export type Created = { id: number };
export type Reference = Created & {
  suggestion: Pick<Params, "layout" | "palette" | "stripe_widths">;
};
export type ProfileData = Record<
  | "display_name"
  | "location"
  | "business_name"
  | "craft"
  | "techniques"
  | "description"
  | "experience_level"
  | "interests"
  | "contact_links",
  string
> & { public_fields: string[]; avatar_asset_id: number | null };
export const headers = { "X-Requested-With": "naseej" };
export async function api<T = unknown>(
  path: string,
  data?: unknown,
  method = data ? "POST" : "GET",
): Promise<T> {
  const file = data instanceof FormData;
  const res = await fetch("/api/" + path, {
    method,
    headers: file
      ? headers
      : { ...headers, "Content-Type": "application/json" },
    body: file ? data : JSON.stringify(data),
  });
  const value = await res.json();
  if (res.status >= 500) report(value.error.request_id);
  if (!res.ok)
    throw new Error(
      value.error.message + " · " + value.error.request_id.slice(0, 8),
    );
  return value;
}
export function useData<T = unknown>(path: string) {
  return useQuery({
    queryKey: [path],
    queryFn: () => api<T>(path),
    retry: false,
  });
}
export type User = { account_type: "business" | "student"; email: string };
export function go(url: string) {
  location.assign(url);
}
