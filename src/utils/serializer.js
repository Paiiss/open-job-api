function serializeValue(value) {
  if (Array.isArray(value)) return value.map(serializeValue);
  if (value && typeof value === "object") {
    const next = {};
    for (const [key, val] of Object.entries(value)) {
      if (
        (key === "id" || key.endsWith("_id")) &&
        (typeof val === "number" || typeof val === "bigint")
      ) {
        next[key] = String(val);
      } else {
        next[key] = serializeValue(val);
      }
    }
    return next;
  }
  return value;
}

module.exports = { serializeValue };
