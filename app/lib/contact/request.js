export const oneLine = (v) =>
  typeof v === "string" ? v.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").trim() : "";
export const manyLines = (v) =>
  typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n\t]/gu, "").trim() : "";

/** One plain address: nothing that could add a second recipient or a header. */
export const isEmail = (v) =>
  v.length <= 200 && /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\.]{2,}$/.test(v);

export const esc = (v = "") =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function clientIp(headers) {
  return (
    [
      headers.get("cf-connecting-ip"),
      headers.get("x-real-ip"),
      (headers.get("x-forwarded-for") || "").split(",")[0],
    ]
      .map((s) => (s || "").trim())
      .find(Boolean) || ""
  );
}
