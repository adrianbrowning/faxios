// A `name=value` query parameter in free text, such as a URL an error message quotes: a `?` or
// `&`, a name, `=`, then the value up to the next `&`, `#`, space or quote. The name can't hold a
// `?` or `&`, so a scan that finds no `=` stops at the next place a match can start, and the whole
// scan is linear. The value runs on through `)` and `:`, which a URL value can hold unencoded:
// masking the punctuation after a URL is better than leaving the end of a secret.
const QUERY_PARAM_IN_TEXT = /([?&])([^=&#?\s]+)=[^&#\s"'<>`]*/g;

// A query name as a server reads it: `+` is a space, then percent-decoded. Malformed escapes
// (`%zz`) stay as written.
function decodeName(name: string): string {
  const spaced = name.replaceAll("+", " ");
  try {
    return decodeURIComponent(spaced);
  }
  catch {
    return spaced;
  }
}

/**
 * `text` with the value of each query parameter whose name, decoded and lower-cased, is in
 * `names` replaced by `mask`, so an error message that quotes a request URL is safe to log.
 */
export default function redactQueryInText(text: string, names: ReadonlySet<string>, mask: string): string {
  if (names.size === 0 || !text.includes("=")) return text;
  return text.replace(QUERY_PARAM_IN_TEXT, (param, separator: string, name: string) =>
    (names.has(decodeName(name).toLowerCase()) ? `${separator}${name}=${mask}` : param));
}
