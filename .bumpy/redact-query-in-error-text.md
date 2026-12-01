---
"@gcmdev/faxios": patch
---

`error.toJSON()` now masks the value of each query parameter that a redact key names (one you list in `redact`, or one `authenticate` adds) wherever a URL shows it: in `message`, `stack`, the `cause` messages, `url` and `baseURL`. A network error's own `message` masks those values too. Before, a runtime that quotes the full request URL when fetch fails, as Deno does, put `authenticate` query credentials in the error text.
