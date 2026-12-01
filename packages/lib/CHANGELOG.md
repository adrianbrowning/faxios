# Changelog






## 0.4.0
<sub>2026-12-01</sub>

- [#346](https://github.com/adrianbrowning/faxios/pull/346)  *(minor)*
  Breaking: In a browser, `authBearer` with `header: "Cookie"` now rejects with `ERR_BAD_OPTION_VALUE` before sending, instead of sending the request without the cookie, which fetch drops. Use `withCredentials` to send the browser's own cookies.
- [#346](https://github.com/adrianbrowning/faxios/pull/346)  *(minor)*
  New `authenticate` plugin (`@gcmdev/faxios/plugins/authenticate`): `authenticate(getCredentials, { origins, overwrite })` sends `{ headers, query, cookies }` from one callback, asked for on every request and try, to your API's origin only, by the same rule as `authBearer`. Query parameters are added to `params` and masked in `error.toJSON()`; cookies go in one `Cookie` header on Node, Deno and Bun. Any header but `Authorization`, any cookie, and any query parameter refuses redirects unless the request sets `redirect`. With a `paramsSchema`, query credentials are added to its output, so the schema needn't list them. Types: `AuthenticateOptions`, `AuthenticateCredentials`, `AuthenticateCredentialValues`. `authBearer` is now `authenticate` with one header. In a browser, which drops a `Cookie` header a request sets, cookie credentials reject with `ERR_BAD_OPTION_VALUE`.
- [#347](https://github.com/adrianbrowning/faxios/pull/347)  *(minor)*
  New `refreshAuth` plugin (`@gcmdev/faxios/plugins/refresh-auth`): `refreshAuth(refresh, { statuses, refreshOn, origins })` runs `refresh` when a request to your API fails with a 401, then sends the request again once, any method, so `authenticate` or `authBearer` installed after it puts the new credentials on the second try. Concurrent 401s share one `refresh` call, a request sent before the last refresh finished is retried without another one, and a request to another origin never triggers one. A request to your API that starts while a refresh runs waits for it, then goes out once with the new credentials; if the refresh fails, it rejects with the refresh's error without being sent. `refresh` can return anything, such as the refresh call's promise; faxios waits for it. A request whose signal aborts while it waits rejects with `CanceledError` at once. `refreshAuth: false` on a request sends it without waiting or refreshing; the refresh call needs it when it goes through the same instance, or it waits for itself.
- [#347](https://github.com/adrianbrowning/faxios/pull/347)  *(minor)*
  New `response.redirected` and `response.url`: whether fetch followed a redirect, and the URL that sent the response. Each is `undefined` when the runtime or a custom `fetch` doesn't report it, such as a hand-built `Response`. `refreshAuth` uses them: a 401 from a host the API redirected to doesn't trigger a refresh.
- [#350](https://github.com/adrianbrowning/faxios/pull/350)  *(patch)*
  A schema whose `validate()` returns `issues` that isn't an array, such as `issues: null`, now rejects with the request's schema error code (for example `ERR_BAD_PARAMS_SCHEMA`) and the "returned a non-Result value" message, instead of a plain `TypeError`.
- [#409](https://github.com/adrianbrowning/faxios/pull/409)  *(patch)*
  `error.toJSON()` now masks the value of each query parameter that a redact key names (one you list in `redact`, or one `authenticate` adds) wherever a URL shows it: in `message`, `stack`, the `cause` messages, `url` and `baseURL`. A network error's own `message` masks those values too. Before, a runtime that quotes the full request URL when fetch fails, as Deno does, put `authenticate` query credentials in the error text.

## 0.3.0
<sub>2026-10-16</sub>

- [#243](https://github.com/adrianbrowning/faxios/pull/243)  *(minor)*
  Breaking: Reject an absolute URL on an instance with a `baseURL` with `ERR_INVALID_URL` unless `allowAbsoluteUrls` is `true`, instead of appending it to the base; `getUri()` throws the same error.
- [#245](https://github.com/adrianbrowning/faxios/pull/245)  *(minor)*
  Breaking: Default `fetchOptions.redirect` to `"error"` when `authBearer` sets a custom `header`, unless the request sets `redirect`, so a redirect can no longer carry the key to another host.
- [#244](https://github.com/adrianbrowning/faxios/pull/244)  *(minor)*
  Breaking: Fill `{key}` placeholders from `pathParams` in `getUri()`, so it returns the URL the request sends instead of the template; a missing placeholder now throws `ERR_BAD_OPTION_VALUE`.
- [#245](https://github.com/adrianbrowning/faxios/pull/245)  *(minor)*
  Breaking: Change `TimingEvent.error` from the raw thrown error to `{ code, message, status }`, and strip `user:pass@` from the reported `url`, so a timing event never carries the request config, headers or URL credentials.
- [#245](https://github.com/adrianbrowning/faxios/pull/245)  *(minor)*
  Breaking: Make `FaxiosError.toJSON()` always mask the `authorization`, `proxy-authorization`, `cookie` and `auth` config keys and strip `user:pass@` from `url` and `baseURL`; `redact` now adds keys to that default list.
- [#246](https://github.com/adrianbrowning/faxios/pull/246)  *(minor)*
  Breaking: Keep `name` as `"FaxiosError"` on every error `FaxiosError.from()` wraps (a `TypeError` from fetch, a `SyntaxError` from JSON parsing); the wrapped error and its own name stay on `error.cause`.
- [#246](https://github.com/adrianbrowning/faxios/pull/246)  *(minor)*
  Breaking: Name the underlying reason and the request in network error messages, such as `Network Error: ECONNREFUSED (GET https://host/path)`, instead of a bare `Network Error`; the URL drops its user info, query and fragment.
- [#247](https://github.com/adrianbrowning/faxios/pull/247)  *(minor)*
  Breaking: Reject request config keys that are neither faxios options nor declared by an installed plugin with `ERR_BAD_OPTION` naming the key, so a typo such as `timout` or an axios option such as `adapter`, `proxy` or `maxRedirects` fails instead of being ignored; removed axios options get a migration hint. Plugins with request options now name them at runtime (`options: { retry: true }`), and `definePlugin`/`FaxiosPlugin` require it. `responseEncoding`, `transitional.advertiseZstdAcceptEncoding`, `responseType: "document"`/`"response"`, `FaxiosError.ERR_DEPRECATED` and the `baseUrl`/`withXsrfToken` misspelling warnings are removed: those options now reject.
- [#246](https://github.com/adrianbrowning/faxios/pull/246)  *(minor)*
  Breaking: Reject a body that is not valid JSON with `ERR_BAD_RESPONSE` whenever `responseType` is `"json"`, and remove `transitional.silentJSONParsing`, which now rejects with `ERR_BAD_OPTION`; leave `responseType` unset to keep the raw string.
- [#246](https://github.com/adrianbrowning/faxios/pull/246)  *(minor)*
  Add `cause` to `FaxiosError.toJSON()`: the wrapped error chain as `{ name, code, message, cause }`, without any config, so a logged network failure names the underlying error. URL user info is stripped from the serialized `message`, `stack` and cause messages.
- [#248](https://github.com/adrianbrowning/faxios/pull/248)  *(minor)*
  Breaking: Merge request headers above instance headers in every group (instance `common` < instance method < instance top-level < request `common` < request method < request top-level), and treat an own `undefined` request option as unset on `request()` and every method alias, so `{ timeout: undefined }` or `{ baseURL: undefined }` keeps the instance value; only `xsrfCookieName` and `xsrfHeaderName` are still cleared by `undefined`. `transitional.validateStatusUndefinedResolves` now defaults to `false`, so `validateStatus: undefined` rejects non-2xx; pass `validateStatus: null` to resolve every status.
- [#249](https://github.com/adrianbrowning/faxios/pull/249)  *(minor)*
  Breaking: Remove any `Content-Type` set for a `FormData` body in every runtime, including one with a caller `boundary`, so the header always carries the boundary the body was encoded with. Node used to keep a caller boundary that didn't match the body.
- [#249](https://github.com/adrianbrowning/faxios/pull/249)  *(minor)*
  Breaking: Split `formToJSON` field names into nested keys only on `.` and brackets, so `first-name` and `last name` stay one key instead of nesting as `{ first: { name } }`.
- [#249](https://github.com/adrianbrowning/faxios/pull/249)  *(minor)*
  Breaking: Reject npm `form-data` package bodies (objects with `getHeaders()`) with `ERR_NOT_SUPPORT` before sending, instead of sending the text `[object FormData]`, and remove the `formDataHeaderPolicy` option. Use the runtime's global `FormData`.
- [#249](https://github.com/adrianbrowning/faxios/pull/249)  *(minor)*
  Breaking: Stop setting `application/x-www-form-urlencoded` on plain string bodies. `fetch` now sends them as `text/plain;charset=UTF-8`, also with `onUploadProgress`; set `Content-Type` or pass a `URLSearchParams` if your server expects a urlencoded string.
- [#250](https://github.com/adrianbrowning/faxios/pull/250)  *(minor)*
  Breaking: Add `ctx.attempt`, the try number on the middleware context (1 for every request), which `retry` and hand-written retry middleware set before each try and `timing` reports, so `TimingEvent.attempt` is now always present (1 without `retry`). The built-in plugins now use only what the package root exports (which now also includes the `FaxiosPluginOptionNames` type) and no longer share a private symbol on `ctx.state`.
- [#251](https://github.com/adrianbrowning/faxios/pull/251)  *(minor)*
  Breaking: Make `timeout` bound the whole request (middleware, schemas, every `retry` try and wait, the fetch and a streamed body) from when it starts, instead of one fetch call; a timed-out request is no longer retried, and changing `ctx.config.timeout` in middleware has no effect. Add `retry({ attemptTimeout })` to limit each try, which then rejects with `ETIMEDOUT` and is retried.
- [#253](https://github.com/adrianbrowning/faxios/pull/253)  *(minor)*
  Breaking: require an explicit response generic to match the `responseSchema` output, so `get<{ nope: string }>(url, { responseSchema: zUser })` is a type error instead of silently retyping `response.data`. Also let schema-less `define()`/`route()` endpoints take `pathParams`, `params` and `data`, infer `define()`/`route()` output from a schema without `~standard.types`, and type `env.Response` so the global `Response` is accepted.
- [#252](https://github.com/adrianbrowning/faxios/pull/252)  *(minor)*
  Breaking: type `response.headers`, `ctx.config.headers` and the transformer `headers` argument as `FaxiosHeaders`, so `has()`, `getSetCookie()`, the shortcuts and `for...of` work without a cast, and remove the `FaxiosResponseHeadersLike` and `FaxiosRequestHeaders` types (import `FaxiosHeaders` instead). The `get<Header>` shortcuts now take the parsers `get()` takes and return matching types, so passing a string such as `getContentType("application/json")`, which always threw at runtime, is a type error.
- [#256](https://github.com/adrianbrowning/faxios/pull/256)  *(minor)*
  Breaking: state TypeScript 5.4 as the minimum version, since the shipped declarations use `NoInfer` and fail to compile on 4.7 to 5.3, and check the declarations against TypeScript 5.4 in CI. Upgrade TypeScript to 5.4 or later.
- [#257](https://github.com/adrianbrowning/faxios/pull/257)  *(minor)*
  Add the `forwardTo` plugin (`@gcmdev/faxios/plugins/forward-to`), which sends each request to a forwarding gateway with its final URL in `X-Forward-To` (or a custom header), on every retry, and can be turned off per request with `forward: false`.
- [#313](https://github.com/adrianbrowning/faxios/pull/313)  *(minor)*
  Breaking: `error.config.data` and `response.config.data` are now the body you passed, not the JSON or urlencoded string faxios sent, so `redact: ["password"]` masks a body password in `error.toJSON()`. A request's `redact` now adds to the instance's instead of replacing it, and the merged list is lower-cased and deduplicated. `toJSON()` also masks redact keys in what a value's own or class `toJSON` returns, leaves out a value whose `toJSON` throws or that loops back to itself, and strips `user:pass@` from `message` and `stack` in linear time, where a long `a.a.a…` path used to block the event loop for seconds. Schema `issues` keep only `message` and each path segment's `key`, so the rejected value a library such as Valibot attaches no longer reaches `toJSON()`. `timing` strips URL user info from `error.message`. A `pipe` that only a polluted `Object.prototype` supplies no longer makes a plain object body count as a stream, so it is sent as JSON and `retry` replays it.
- [#312](https://github.com/adrianbrowning/faxios/pull/312)  *(minor)*
  Breaking: When faxios sets the XSRF header and the request doesn't set `fetchOptions.redirect`, it now sends the request with `redirect: "error"`, so a redirect rejects with `ERR_NETWORK` instead of carrying the token to another origin; set `fetchOptions: { redirect: "follow" }` to follow redirects you trust. `withCredentials: false` now maps to fetch `credentials: "same-origin"` instead of `"omit"`, so same-origin requests send cookies again, as with XHR and axios; only `withCredentials: true` maps to `"include"`.
- [#316](https://github.com/adrianbrowning/faxios/pull/316)  *(minor)*
  Breaking: `GenericAbortSignal` now extends `AbortableSignal`, so it requires `addEventListener` and `removeEventListener` typed `(type: "abort", listener: () => void) => unknown` (TypeScript rejects one that can't take that call, such as one with a third required parameter), and a `signal` without them (such as `{ aborted: false }`) rejects with an `ERR_BAD_OPTION_VALUE` `FaxiosError` before middleware runs, instead of a raw `TypeError` or being silently ignored when `timeout` is set. To migrate, pass a real `AbortSignal` (from an `AbortController` or `AbortSignal.timeout()`), or wrap a polyfilled signal in an object that implements `addEventListener` and `removeEventListener`. A request with a long-lived caller `signal` and a `timeout` (and each `retry` try with `attemptTimeout`) no longer stays linked to that signal after it settles, so reusing one signal for many requests no longer grows memory. A `responseType: "stream"` body behind `retry({ attemptTimeout })` now stays under the request's `timeout` and `signal` until it is read or cancelled, so a stalled body rejects with `ETIMEDOUT` instead of hanging.
- [#317](https://github.com/adrianbrowning/faxios/pull/317)  *(minor)*
  Breaking: `responseType: "JSON"` (any case) now parses JSON like `"json"`, including its strict-JSON errors; it used to resolve the raw body string, so `data` changes type and a body that isn't JSON now rejects with `ERR_BAD_RESPONSE`. Also fixed three response edge cases. With `responseType: "stream"`, a 4xx or 5xx response no longer errors its body: `error.response.data` is a readable stream with the server's error body, and the request's `timeout` and `signal` govern it until it is read or cancelled, as for a 2xx body; `retry` cancels the body of a status error it retries, or drops because `onRetry` or `delay` threw. `maxContentLength` no longer rejects a `HEAD`, `204`, `205` or `304` response for the `Content-Length` it declares, since those carry no body. A `ReadableStream` body counts as sent only when `fetch` is called, so middleware that calls `next()` again after a try that failed before sending can send the unread stream.
- [#319](https://github.com/adrianbrowning/faxios/pull/319)  *(minor)*
  Breaking: invalid request, serializer and schema inputs now reject instead of being quietly accepted. An explicit `method` of `""`, `0` or `false` rejects with `ERR_BAD_OPTION_VALUE` instead of sending `GET`; `undefined` and `null` still mean the default. An unknown `paramsSerializer` or `formSerializer` key (`indexs`, `dot`) rejects with `ERR_BAD_OPTION`, a serializer value of the wrong type with `ERR_BAD_OPTION_VALUE`, and these option errors now carry `error.config`. A `maxDepth` that isn't a non-negative integer or `Infinity` (`NaN`, `-1`) rejects with `ERR_BAD_OPTION_VALUE`. A `paramsSchema` whose output isn't an object, `URLSearchParams`, `null` or `undefined` rejects with `ERR_BAD_PARAMS_SCHEMA`. Standard Schema results that are Promises from another realm (an iframe or `vm` context) are now awaited. `getUri()` normalizes and checks the config like a request, so a `URL` instance `url` works and invalid options reject with the same error. A malformed percent-encoded XSRF cookie is sent as written instead of throwing a `URIError`.
- [#318](https://github.com/adrianbrowning/faxios/pull/318)  *(minor)*
  Breaking: the `retry` plugin's `attempts` must now be an integer from 1 to 10, in the plugin options and in a per-request `retry` override alike; 11 or more rejects with `ERR_BAD_OPTION_VALUE` before a request is sent, so one call can't turn into a flood of tries against a failing server. `maxContentLength` is now enforced on the read body whenever the counting stream wrapper didn't apply, so an `env.fetch` that returns a Response-like value without a stream `body` no longer bypasses it in runtimes with stream responses. String bodies, `FormData` string values and string responses are measured in UTF-8 bytes without encoding a copy, so checking an oversized body against `maxBodyLength` or `maxContentLength` no longer allocates a buffer as large as the body.
- [#322](https://github.com/adrianbrowning/faxios/pull/322)  *(minor)*
  Breaking: request URLs are resolved in one place, and plugins use the same resolver. A `url` is absolute only when a scheme is followed by `//`, as in axios, so a relative path with a colon in its first segment (`documents:batchGet`, `localhost:3000/x`) now joins `baseURL` instead of rejecting with `ERR_INVALID_URL` or being sent as a bare scheme; this also applies to the `unsafe/helpers/isAbsoluteURL.js` export. The `unsafe/core/buildFullPath.js` export now throws a `FaxiosError` with `ERR_INVALID_URL` when the URL or the `baseURL` it joins contains a tab or line break, which the URL parser would silently drop. `resolveRequestURL(config)` is now exported from the package root for plugins, and `ctx.instanceBaseURL` carries the instance's own `baseURL`. `authBearer` bases its default origin rule on the instance `baseURL`, so a per-request `baseURL` override no longer receives the token, and a request core rejects (an absolute URL with `allowAbsoluteUrls: false`) no longer calls `getToken`. `authBearer` also sends no token for a URL with a `pathParams` placeholder in its scheme or host (`"https://{host}/x"`). A `url`, or a `baseURL` joined to it, that contains a tab or line break now rejects with `ERR_INVALID_URL`, because the URL parser drops those characters and `"{s}:\t//host"` would otherwise look relative to faxios but go to `host`. An empty path param value (`""`) now rejects with `ERR_BAD_OPTION_VALUE`, because it would join the slashes around it and send `/{org}/{repo}` to `//host`. `timing` reports a rejected absolute URL as given instead of joined to `baseURL`. A missing path param rejects with one `ERR_BAD_OPTION_VALUE` error carrying the config, without another `FaxiosError` as its `cause`; path params are filled in only in the URL dispatch sends, after the schemas run, so `error.config.url` keeps the template.
- [#323](https://github.com/adrianbrowning/faxios/pull/323)  *(minor)*
  Breaking: a `create()` child's headers now layer over the parent's the way request headers do: any child header, `common` included, beats every parent header, and a child method group applies to that method only. Before, a parent's top-level header beat the same header in a child's `common` or method group. `create()` children and `eject()` no longer leave plugin option defaults behind: a child no longer copies the defaults the parent's plugins declared (such as `retry`), and `eject()` removes the defaults for the ejected plugin's options, so requests stop rejecting with `ERR_BAD_OPTION` (`Unknown option retry`). Requests no longer deep-merge headers only to discard the result.
- [#324](https://github.com/adrianbrowning/faxios/pull/324)  *(minor)*
  Breaking: A string body with a JSON `Content-Type` is sent as written (trimmed) and is no longer run through `JSON.parse`, so a string that isn't valid JSON is sent as is instead of being wrapped in quotes as a JSON string. A custom `env.fetch` now gets one `Request` that carries the body, plus an init that repeats the Request's members with an own `body` that adds no new body (`null` in Node and Deno, `undefined` in Bun); read the body from the `Request` (`await input.text()`), not `init.body` (with `env.Request: null` the body is still in `init.body`). `init.headers` is now the Request's `Headers` object instead of a plain object, so `init.headers["content-type"]` is `undefined`; use `init.headers.get("content-type")`. `init.duplex` is set only for a stream body. Each request now does its work once: the body is read once, header values are sanitized once, a rejected request's stack is stitched only when `error.stack` is read, and `mergeConfig` no longer rebuilds its merge strategies on every call. The `forwardTo` plugin forwards the body from the adapter's `Request`: a stream body as a stream, any other body as bytes with its Content-Length.
- [#325](https://github.com/adrianbrowning/faxios/pull/325)  *(minor)*
  Breaking: unused legacy API is removed. `FaxiosHeaders.accessor()` is gone; the built-in `get`/`set`/`has` shortcuts (`getContentType()` and the rest) are still there. `FaxiosError.ECONNREFUSED` and `FaxiosError.ERR_FR_TOO_MANY_REDIRECTS` (never raised) (to detect a refused connection or a redirect loop, check `err.code === "ERR_NETWORK"` and read the transport error on `err.cause`), the legacy browser fields `description`, `number`, `fileName`, `lineNumber`, `columnNumber` and `event` (and their `toJSON()` keys), and the `customProps` argument of `FaxiosError.from()` are removed. Progress events no longer have an `event` key. React Native support code is removed. A strict-JSON parse failure still rejects with `ERR_BAD_RESPONSE`, `error.response` and `error.status`, but the default `transformResponse` now throws the bare `SyntaxError` when called on its own; faxios builds the `FaxiosError` around it.
- [#326](https://github.com/adrianbrowning/faxios/pull/326)  *(minor)*
  Breaking: the `@gcmdev/faxios/unsafe/utils.js` subpath is removed; the internal helpers it exposed are not part of the API. Replace its predicates with plain `typeof`/`instanceof` checks (or your own helpers); the URL helpers stay available as `unsafe/helpers/buildURL.js`, `unsafe/helpers/combineURLs.js`, `unsafe/helpers/isAbsoluteURL.js` and `unsafe/core/buildFullPath.js`. A custom `toFormData` visitor now gets only the helpers `FormDataVisitorHelpers` declares (`convertValue`, `defaultVisitor` and `isVisitable`), no longer a copy of every `utils.is*` predicate. Importing faxios in a browser without `setImmediate` no longer adds a permanent `message` listener to the window. The fetch adapter encodes string bodies with the runtime's `TextEncoder` only.
- [#328](https://github.com/adrianbrowning/faxios/pull/328)  *(minor)*
  Breaking: `toFormData`'s `options` argument is now typed `FormSerializerOptions`, so TypeScript rejects an unknown or wrongly typed serializer option that it accepted before (the runtime is unchanged). `toFormData` now accepts the global `FormData` (and any FormData-like object with an `append` method) without a cast, returns `FormData` when no target is passed, and returns the target's own type otherwise. Every request API, including the `Faxios` class, its method aliases and `faxios(url)`, accepts a `URL` instance wherever it takes a URL; `faxios(url)`, `faxios(url, config)` and `request(url, config)` now also send to a `URL` at runtime (before, a positional `URL` was treated as an empty config); the method aliases already did. The `Faxios` class overloads now reject an explicit response generic that disagrees with `responseSchema`, as the `faxios` instance already did. `FaxiosProgressEvent`, `GenericAbortSignal`, `GenericFormData`, `FaxiosRequestTransformer`, `FaxiosResponseTransformer`, `FaxiosBasicCredentials`, `ParamsSerializerOptions`, `CustomParamsSerializer`, `FormSerializerOptions`, `FaxiosDefaults`, `FaxiosPluginSpec` and `TransitionalOptions` are exported from the package root. The upload-progress docs now say why `onUploadProgress` isn't called in Deno and Bun.
- [#329](https://github.com/adrianbrowning/faxios/pull/329)  *(minor)*
  Breaking: request methods on the instance and the `Faxios` class take `<T, D>` and always resolve to `FaxiosResponse<T, D>`; the third `R` type parameter is removed, so `faxios.get<User, string>()` now types `D` and a non-`FaxiosResponse` result is a type error. `RawFaxiosRequestConfig` is removed (use `FaxiosRequestConfig`). `FaxiosLike`, the instance shape `define()` and `route()` take, is still exported from the package root but is marked `@internal`: don't rely on it. The public `mergeConfig` takes `FaxiosDefaults | FaxiosRequestConfig` and a `FaxiosRequestConfig` and returns a `FaxiosRequestConfig` without an open index signature, so a misspelt key or wrong value type is a type error. `FaxiosHeaders` (constructor, `set`, `from`, `concat`) and the `headers` config option accept a `Headers`, a `Map` or an array of `[name, value]` pairs, and header values must be header values: `set("X-A", { nested: 1 })` and `set({ ... }, () => true)` are type errors. `fetchOptions` is the new `FaxiosFetchOptions` type: standard `RequestInit` keys are checked (`{ cache: 42 }` is a type error) while runtime extensions such as `dispatcher`, `next` and `cf` still pass. `FaxiosError.code` is `FaxiosErrorCode | (string & {})`, with the new exported `FaxiosErrorCode` union of the code statics on `FaxiosError`. `HttpStatusCode` has literal types (`HttpStatusCode.NotFound` is `404`) and a typed reverse lookup (`HttpStatusCode[404]` is `"NotFound"`). `all()` is typed like `Promise.all`, `spread()` keeps its callback's parameter and return types, and `formToJSON()` returns `null | Record<string, unknown>`. The published declarations no longer name DOM-only types, so a Node-only project (`lib: ["ES2023"]`, `types: ["node"]`, `skipLibCheck: false`) type-checks them; web types such as `Request`, `URL` and `RequestInit` resolve to the project's own globals when it declares them. Every optional config field and header also takes `undefined`, so `{ timeout: maybeNumber }` and `headers: { Authorization: undefined }` compile under `exactOptionalPropertyTypes`.
- [#338](https://github.com/adrianbrowning/faxios/pull/338)  *(minor)*
  Breaking: `getUri()` throws a `FaxiosError` with `ERR_INVALID_URL` for a config with neither `url` nor `baseURL`, where it returned `undefined`. `post`, `put`, `patch`, `query`, `postForm`, `putForm` and `patchForm` now send headers given as a `Headers`, a `Map` or `[name, value]` pairs, which they dropped, and `create({ headers })` with one of those keeps the inherited `common` and method groups and `defaults.headers.common`. The exported `mergeConfig` merges `headers` given in those forms the same way, and the result's `headers` is a plain object. A `responseType: "stream"` body stays under the request's `timeout` and signal when middleware passes `next` a context with a new `ctx.state`, or a context rebuilt from its fields. A request that sends the XSRF header, or a custom `authBearer` header, refuses redirects when `fetchOptions.redirect` is an own `undefined`, as it does when the key is missing.

  The retry plugin now rejects a signal without an `aborted` flag with `ERR_BAD_OPTION_VALUE`, as a request does.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  Breaking: `new CanceledError(message, config)` and `canceledFromSignal(signal, config)` now type `config` as `InternalFaxiosRequestConfig` (the type `error.config` already claimed), so a plain request config with object headers no longer type-checks there; pass the config faxios hands you, such as `ctx.config`. `unsafe/core/buildFullPath.js` now takes `string | undefined` URLs and returns `string | undefined` instead of passing other values through typed as `string`. A truthy non-string `baseURL` now rejects with `ERR_BAD_OPTION_VALUE` instead of a `TypeError`.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  Breaking: two error codes change. A `responseType: "formdata"` body that can't be parsed rejects with `ERR_BAD_RESPONSE` instead of `ERR_NETWORK`, so `retry` no longer retries it. A response stream chunk that isn't bytes rejects with `ERR_BAD_RESPONSE` (was `ERR_BAD_REQUEST`) and carries `error.config`. If you match those codes, check `ERR_BAD_RESPONSE` instead. The XSRF token is set on a copy of the request headers, so `error.config.headers` and `error.toJSON()` no longer carry it. Error messages (and `timing` plugin errors) strip user info through the last `@`, so `https://user:p@ss@host` no longer leaves `ss@` behind. A `responseType: "stream"` body is cancelled when a custom `transformResponse` throws, instead of holding the request open until its signal aborts.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  Breaking: remove three no-op legacy items. `transitional.clarifyTimeoutError` is gone, so passing it rejects with `ERR_BAD_OPTION` like any unknown `transitional` key (timeouts already always rejected with `ETIMEDOUT`; delete the option). `FaxiosError.ECONNABORTED` is removed and `"ECONNABORTED"` leaves `FaxiosErrorCode`; faxios never raised it, so check `error.code === "ETIMEDOUT"` for a timeout. The `Cancel` alias is removed from the root exports and the default instance; use `CanceledError`.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  The package root now exports `canceledFromSignal`, `assertSignal`, `onAbort`, `raceAbort` (with the `AbortableSignal` type) and `hasOwnInPrototypeChain`, so plugins reuse core's cancellation, signal and prototype-walk rules instead of copying them. The `retry` plugin uses them, and no longer hangs on a request body that is a `Proxy` whose `getPrototypeOf` makes the prototype chain a cycle.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  Breaking: `maxContentLength` and `maxBodyLength` now take only `-1` (unlimited) or a finite number of bytes from `0`. Any other value, such as a string like `"1048576"`, `NaN`, `Infinity`, `null` or a negative number other than `-1`, rejects with `ERR_BAD_OPTION_VALUE` before the request is sent. Before, these values switched the size check off without an error. If you read a limit from an environment variable, convert it with `Number()` first.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  The package root now exports `stripUserInfo` and `stripUserInfoInText`, so plugins remove URL user info (`user:pass@`) with core's rules instead of copying its regexes: `stripUserInfo` from a URL, `stripUserInfoInText` from free text such as an error message. `FaxiosError#toJSON()` and the `timing` plugin use them.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(minor)*
  Breaking: `timeout` must be a number. A numeric string (`"30"`), `true`, `" "` or `[]` now rejects with `ERR_BAD_OPTION_VALUE` instead of being converted with `Number()`; `undefined` and `null` still mean no timeout.
- [#259](https://github.com/adrianbrowning/faxios/pull/259)  *(patch)*
  Fixed `cancel()` on a `responseType: "stream"` body (and on a tracked upload body) hanging while a read of a stalled source was pending: faxios now cancels the source at once, so the cancel settles and the connection and its lock are released.
- [#302](https://github.com/adrianbrowning/faxios/pull/302)  *(patch)*
  Drop the `engines.pnpm` requirement and the axios-era `contributors` list from the published manifest, so pnpm 8 and 9 installs no longer warn or fail under `engine-strict`. The bundled `configure-requests` skill now uses `https://api.example.com` with a neutral path in its `define()` example instead of a real vendor CDN.
- [#304](https://github.com/adrianbrowning/faxios/pull/304)  *(patch)*
  Correct the docs inherited from axios: faxios needs Node.js 24 or later (the 0.1.0 notes said Node 18+), `onUploadProgress` works in Node.js (the 0.1.0 notes said it was removed), `maxContentLength` and `maxBodyLength` default to `-1`, and `null` params are dropped. `MIGRATION_GUIDE.md` covers moving from axios to faxios and, in a new "Upgrading from faxios 0.2" section, the breaking changes in 0.3.0; the upgrade page is "Coming from axios", the README names every supported runtime, and the unused `ECOSYSTEM.md`, examples and sandbox are removed.
- [#311](https://github.com/adrianbrowning/faxios/pull/311)  *(patch)*
  `FaxiosHeaders` now skips the header names `__proto__`, `constructor` and `prototype`, so a header map from `JSON.parse` with an own `__proto__` key no longer replaces the prototype of the headers object and its other headers are kept. Parsed response headers keep names that exist on `Object.prototype`, such as `ToString` or `ValueOf`, instead of dropping them. The built-in `authBearer` and `forwardTo` plugins now pass a null-prototype `ctx.config` (and `env` for `forwardTo`) to the middleware after them.
- [#314](https://github.com/adrianbrowning/faxios/pull/314)  *(patch)*
  `use()` now registers a plugin's capabilities atomically. If reading a plugin's `provides` throws (for example from a getter), or a capability collides with one another plugin already provides, the instance keeps its previous capabilities and middleware, so no partial "ghost" capability blocks a later `use()` of the fixed plugin. Requests already running keep the capabilities they started with.
- [#315](https://github.com/adrianbrowning/faxios/pull/315)  *(patch)*
  Fixed transport failures on Deno and Bun missing `ERR_NETWORK`: any error `fetch` rejects with while sending is now `ERR_NETWORK` with the runtime's error on `error.cause`, whatever its message or code, so the default `retry()` predicate retries a refused connection on every runtime. An unparseable URL now rejects with `ERR_INVALID_URL` also when `onUploadProgress` or `maxBodyLength` is set, and a request with neither `url` nor `baseURL` rejects with `ERR_INVALID_URL` instead of a code-less `TypeError`. With `responseType: "json"`, a 4xx or 5xx response whose body isn't JSON now rejects with its status error (`Request failed with status code N`, `ERR_BAD_REQUEST` or `ERR_BAD_RESPONSE`), keeps the raw body on `error.response.data` and puts the parse error on `error.cause`.
- [#327](https://github.com/adrianbrowning/faxios/pull/327)  *(patch)*
  Named imports from the package root no longer keep the whole library in a bundle: `import { isCancel } from "@gcmdev/faxios"` now bundles to a few bytes instead of about 55 KB, and `import { retry } from "@gcmdev/faxios/plugins/retry"` no longer pulls in the request pipeline (about 16 KB instead of 60 KB). Importing faxios no longer probes the runtime's `Request` and `Response`; the first request does it.
- [#330](https://github.com/adrianbrowning/faxios/pull/330)  *(patch)*
  Fixed an async-iterable request body, such as an async generator, being sent as `{}` with `Content-Type: application/json`: faxios now sends it as a stream of its chunks (string chunks are UTF-8 encoded) and sets no `Content-Type`. Like other stream bodies, it is read once: `retry` doesn't retry it, and sending it again (for example from middleware that calls `next` twice) rejects with `ERR_BAD_REQUEST`.
- [#332](https://github.com/adrianbrowning/faxios/pull/332)  *(patch)*
  Correct the packaged agent skill and option docs: the skill no longer tells agents to import `spread` by name (it is only on the default export), and says `pathParams` is required when `pathParamsSchema` is set and optional otherwise. The docs now say `transformRequest` runs for every method, list `QUERY` among body-carrying methods, describe `forcedJSONParsing` as parsing JSON only when `responseType` is unset, and use `ETIMEDOUT` as the example timeout code.
- [#335](https://github.com/adrianbrowning/faxios/pull/335)  *(patch)*
  Bring the packaged `configure-requests` agent skill up to date with the surface this release ships: its import table now lists `@gcmdev/faxios/plugins/forward-to`, so an agent no longer flags a valid `forwardTo` import as unsupported, and its timeout guidance cites the file that raises `ETIMEDOUT` for the whole-request deadline. The release step now syncs the skill's `library_version` to the published version, and the skill metadata tracks the files that own the timeout, signal, unknown-option and URL-resolution rules it teaches, so a change to any of them flags the skill for review.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(patch)*
  The method aliases (`get`, `post`, `postForm`, ...) merge the request config once, in `request()`, instead of twice. Repeated header names from an iterable are collected without copying the array on each repeat, and the data-URL size estimate no longer allocates per character. A polyfill signal typed `addEventListener(type: "abort", …)` fits `GenericAbortSignal`. `FormDataVisitorHelpers` and `SerializerVisitor` are exported as types from the package root.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(patch)*
  `authBearer` with a custom `header` now adds that header to the request's `redact` list, so `error.toJSON()` masks the key, as it masks `Authorization`. Before, the key showed in plain text in serialized errors.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(patch)*
  Fixed `error.config` on errors a request or `getUri()` throws before it is sent (an unknown option, a bad `method`, `url`, `responseType`, `transitional` or size limit): `headers` is now the `FaxiosHeaders` the request would send, where it was missing before, and on a bad `method` a `URL` url is its `href`. `resolveRequestURL()` now rejects a `url` that isn't a string or `URL` with `ERR_BAD_OPTION_VALUE` ("option url must be a string or URL"), the error the request itself rejects with, instead of `ERR_INVALID_URL`; this includes a url middleware sets to a non-string.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(patch)*
  `retry` with `attemptTimeout` now passes a null-prototype `ctx.config` to the middleware after it, like every other `ctx.config`. Before, that middleware could read keys inherited from a polluted `Object.prototype`.
- [#341](https://github.com/adrianbrowning/faxios/pull/341)  *(patch)*
  `route()` builders now have a `query` helper, so a route can define an endpoint for the HTTP `QUERY` method like `faxios.query()`.

## 0.2.4
<sub>2026-10-13</sub>

- [#222](https://github.com/adrianbrowning/faxios/pull/222)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed formDataToJSON dropping non-ASCII field names, so fields like 名前 and 姓 now map to their own keys instead of merging under "undefined".
- [#225](https://github.com/adrianbrowning/faxios/pull/225)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed FaxiosHeaders getSetCookie() returning a string instead of a one-element array when a response has a single set-cookie header.
- [#229](https://github.com/adrianbrowning/faxios/pull/229)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed Deno types for isFaxiosError, isCancel, mergeConfig, CanceledError, Faxios, toFormData, HttpStatusCode, VERSION and the unsafe/* exports, which Deno read as any or loose JS types instead of the shipped .d.ts.
- [#226](https://github.com/adrianbrowning/faxios/pull/226)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed a middleware that forgets to return next(ctx) crashing later with a TypeError; the request now rejects with an ERR_BAD_RESPONSE FaxiosError that names the cause.
- [#226](https://github.com/adrianbrowning/faxios/pull/226)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed retry treating malformed Retry-After values such as 1.5 or -1 as past dates and retrying at once; only delta-seconds and RFC 9110 HTTP dates are honoured now.
- [#223](https://github.com/adrianbrowning/faxios/pull/223)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed config merging: request(url, config) no longer writes url into your config, route() method configs now merge headers and nested options with the route config, and headers literally named like a method group (such as get or common) are sent instead of dropped.
- [#228](https://github.com/adrianbrowning/faxios/pull/228)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed getUri() ignoring allowAbsoluteUrls, so on an instance with baseURL it now returns the same URL the request is sent to.
- [#224](https://github.com/adrianbrowning/faxios/pull/224)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed an abort during an async `requestSchema` or `paramsSchema` waiting for the schema to finish when the instance has no middleware; the request now rejects with `ERR_CANCELED` at once and sends nothing.
- [#230](https://github.com/adrianbrowning/faxios/pull/230)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed basic auth with a non-ASCII username throwing InvalidCharacterError; the Authorization header is now built once and UTF-8 encodes both username and password.
- [#224](https://github.com/adrianbrowning/faxios/pull/224)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed `controller.abort(reason)` losing the reason: every `CanceledError` now takes its message from an `Error` or string reason and keeps an `Error` reason as `cause`, at every stage of the request.
- [#230](https://github.com/adrianbrowning/faxios/pull/230)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed a null or non-object config, a non-string or invalid method, and a url that isn't a string or URL rejecting with an uncoded error; they now reject with ERR_BAD_OPTION_VALUE, and a URL instance is sent as documented.
- [#230](https://github.com/adrianbrowning/faxios/pull/230)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed transport failures rejecting without a code: a URL fetch can't parse rejects with ERR_INVALID_URL (with a hint that relative URLs need a baseURL outside the browser), a request the runtime refuses to build rejects with ERR_BAD_REQUEST, and a response body that fails mid-read rejects with ERR_NETWORK.
- [#224](https://github.com/adrianbrowning/faxios/pull/224)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed `timeout` values below 0 or above 2147483647 ms timing out at once, and retry `maxDelay` / `maxRetryAfter` values above 2147483647 ms retrying at once; they now reject with `ERR_BAD_OPTION_VALUE` naming the option.

## 0.2.3
<sub>2026-10-12</sub>

- [#212](https://github.com/adrianbrowning/faxios/pull/212)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed Blob, File, ArrayBuffer, typed-array and stream request bodies being sent with Content-Type application/x-www-form-urlencoded; the runtime now uses Blob.type or sends no Content-Type.
- [#211](https://github.com/adrianbrowning/faxios/pull/211)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed toFormData leaking helpers between calls, ignoring the formSerializer Blob option, and throwing uncoded errors; every toFormData failure is now a FaxiosError with a code.
- [#213](https://github.com/adrianbrowning/faxios/pull/213)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed the fetch adapter leaking resources: a response over maxContentLength now closes its connection, an upload stream over maxBodyLength is cancelled and unlocked, a stream response with no body (204, 304, HEAD) releases its signal listener and timer, and passing a new env.fetch on every request (as in SvelteKit) no longer grows memory.
- [#210](https://github.com/adrianbrowning/faxios/pull/210)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed an error thrown by onUploadProgress or onDownloadProgress becoming an uncaught exception; it is now caught and ignored and the request settles normally.
- [#210](https://github.com/adrianbrowning/faxios/pull/210)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed onDownloadProgress reporting 100% after the first chunk of a compressed response; total is now undefined and lengthComputable false when Content-Encoding is set.
- [#214](https://github.com/adrianbrowning/faxios/pull/214)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed web `ReadableStream` request bodies wrapped for `onUploadProgress` or `maxBodyLength`: typed-array chunks such as `Uint16Array` now send all their bytes and string chunks are UTF-8 encoded instead of arriving empty; other chunk types reject with `ERR_BAD_REQUEST`. Tracked streams also stop copying each chunk, and response headers are parsed once with constant-time header lookups.
- [#213](https://github.com/adrianbrowning/faxios/pull/213)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed `responseType: "stream"` so an errored or cancelled body aborts the request and releases its connection, while `timeout` and `signal` keep applying until the body is fully read or cancelled.
- [#215](https://github.com/adrianbrowning/faxios/pull/215)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed uploads with onUploadProgress failing with ERR_NETWORK in Chromium and WebKit: browsers now send the body unwrapped and don't call onUploadProgress, and a FormData body is no longer read into memory to measure it.

## 0.2.2
<sub>2026-10-12</sub>

- [#202](https://github.com/adrianbrowning/faxios/pull/202)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed authBearer sending `Bearer null` or an empty token: when getToken returns anything other than a non-empty string, the request is sent without the auth header.
- [#202](https://github.com/adrianbrowning/faxios/pull/202)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed pathParams values `.` and `..` (including percent-encoded forms like `%2e%2e`) moving the request to another path; they now reject with ERR_BAD_OPTION_VALUE.
- [#203](https://github.com/adrianbrowning/faxios/pull/203)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed sending a stream request body a second time, for example from middleware that calls next() again: it now rejects with a FaxiosError coded ERR_BAD_REQUEST instead of an uncoded TypeError or an empty body.
- [#204](https://github.com/adrianbrowning/faxios/pull/204)  *(patch)* Thanks [@adrianbrowning](https://github.com/adrianbrowning)!
  Fixed request bodies and query params dropping keys named constructor, prototype or __proto__, and stopped a polluted Object.prototype from changing the fetch init, the transport, form serialization or the default method.

## v0.2.1 — October 10, 2026

### Features

- **Go-to-definition lands on TypeScript source, and path params are documented in the types:** the package now ships `src/**/*.ts` and a `.d.ts.map` next to every `.d.ts`, so go-to-definition in an editor opens the `.ts` source instead of the declaration, and the existing `.js.map` files resolve too. `pathParams` and `pathParamsSchema` (on request configs, `define()` endpoint calls and `route()` configs), `define()`, `route()`, `getUri()` and the define/route types now have JSDoc, so hovers say that placeholders are `{key}`, how values are encoded, which errors a missing value or schema failure raises, and that `getUri()` doesn't substitute `pathParams`. (**#147**)

### Fixes

- **The package includes `LICENSE` again:** `@gcmdev/faxios@0.2.0` was published without a `LICENSE` file, so its tarball shipped axios-derived code without the MIT copyright and permission notice. `0.1.0` had one. The file now lives in `packages/lib/LICENSE` as a copy of the root `LICENSE`, and a check fails `lint:ts` and the publish workflow when `npm pack` would leave it out or the copy differs from the root file. The notice also adds a copyright line for the fork under the axios one. (**#160**)

### Documentation

- Fixed middleware docs examples that used `:id` instead of `{id}` path placeholders. (**#146**)
- **Documented wiring `define()`/`route()` on an instance with middleware.** (**#148**)
- Documented downloading binary files with `responseType: "arraybuffer"` and corrected the `responseType` list. (**#149**)

## v0.2.0 — October 9, 2026

### Breaking Changes

- **Static helpers are typed only on the default export:** `FaxiosInstance` no longer declares `Faxios`, `CanceledError`, `Cancel`, `isCancel`, `isFaxiosError`, `FaxiosError`, `FaxiosHeaders`, `VERSION`, `toFormData`, `formToJSON`, `all`, `spread`, `mergeConfig`, `HttpStatusCode` or `default`. Only the default export ever had them at runtime, so `faxios.create().isCancel(err)` type-checked and then threw. They now live on the new `FaxiosStatic` type, which is the type of the default export. Use the default export or the named exports (`isCancel`, `all`, …). (**#100**)
- **`paramsSerializer.encode` now takes and returns `string`:** `ParamEncoder` is typed `(value: string, defaultEncoder: (value: string) => string) => string` instead of `unknown` in and out. Runtime behavior is unchanged. Encoders that returned a non-string always produced `"undefined"` or `"[object Object]"` in the query string, and they are now type errors. Migration: return a string from your encoder, e.g. `encode: (v, d) => d(v)` or `encode: encodeURIComponent`.
- **Request `headers` are strictly typed, with autocomplete:** `headers` on every request config, method alias, `create()`, `define()` and `route()` is now `FaxiosConfigHeaders` instead of `Record<string, unknown>`. It accepts a flat header bag, method header groups (`common`, `get`, `post`, …), both mixed in one object, or a `FaxiosHeaders` instance. Editors suggest common header names and `Content-Type` values, and any other name or MIME string is still accepted. Header values must be `string`, `number`, `string[]`, `boolean`, `null` or `undefined`; objects and functions are now type errors. Runtime behavior is unchanged. Migration: convert other values yourself, e.g. `"X-Id": String(id)`. `FaxiosConfigHeaders`, `RawFaxiosRequestHeaders` and `HeadersDefaults` are now exported, `Location` is no longer a suggested request header, and `CreateFaxiosDefaults` is now the same type as `FaxiosRequestConfig`.
- **`defaults` is typed with its real shape:** `faxios.defaults` and the `defaults` of every `create()` instance were typed `{ headers: Record<string, unknown> } & Record<string, unknown>`, so `faxios.defaults.headers.common["Authorization"] = token` failed strict TypeScript with `'...common' is of type 'unknown'`. `defaults` is now the request config with `headers` typed as `HeadersDefaults` (`common` plus one header group per method) and any other key a header value, which applies to every method. `defaults.headers.common[...]`, `defaults.headers.post[...]`, `defaults.headers["X-Name"]`, `defaults.timeout` and `defaults.baseURL` type-check without casts. Runtime behavior is unchanged. Keys that aren't config options, non-header values under `defaults.headers`, and wrongly typed options such as `defaults.timeout = "1000"` are now type errors. Migration: drop casts like `defaults.headers as unknown as HeadersDefaults`, and move custom data off `defaults`. (**#72**)
- **`FaxiosRequestHeaders` declares the Accept-Encoding shortcuts, not Content-Encoding:** the `headers` argument of `transformRequest` (typed `FaxiosRequestHeaders`) now has `getAcceptEncoding`, `setAcceptEncoding` and `hasAcceptEncoding`, which faxios has always registered at runtime but the type didn't declare, so calling them was a type error. `getContentEncoding`, `setContentEncoding` and `hasContentEncoding` are removed from the type. They were never registered, so any call threw `TypeError: ... is not a function` at runtime. Migration: use `headers.get("Content-Encoding")`, `headers.set("Content-Encoding", value)` and `headers.has("Content-Encoding")`. (**#74**)
- **Header `rewrite` is typed `boolean`:** the `rewrite` argument of `FaxiosHeaders#set`, the `set<Header>` accessors (`setContentType`, `setAuthorization`, …) and the matching `FaxiosRequestHeaders` methods no longer accepts a function. The types advertised `(value, name) => boolean`, but `set` never called it, so passing one behaved like `false` and left an existing header unchanged. Passing a function is now a type error. Runtime behavior is unchanged. Migration: pass `true` to overwrite, `false` to keep an existing value, or omit it for the default. (**#75**)
- **Interceptors are removed:** `faxios.interceptors`, `instance.interceptors`, the `FaxiosInterceptorOptions`, `FaxiosInterceptorFulfilled`, `FaxiosInterceptorRejected` and `FaxiosInterceptorHandler` types, and `transitional.legacyInterceptorReqResOrdering` are gone. Use `.use()` middleware instead; one middleware covers both sides of a request. Passing `legacyInterceptorReqResOrdering` now throws `ERR_BAD_OPTION` ("Unknown option"). Request interceptors ran last-registered-first, while middleware runs in registration order on the way in, so reverse the order when migrating several request interceptors. `runWhen` becomes an `if` in the middleware, and `synchronous` has no equivalent. Migration: `api.interceptors.request.use(config => { config.headers.set("Authorization", token); return config; })` becomes `api.use(async (ctx, next) => { ctx.config.headers.set("Authorization", token); return next(ctx); })`, and `api.interceptors.response.use(onOk, onError)` becomes `api.use(async (ctx, next) => { try { return onOk(await next(ctx)); } catch (err) { return onError(err); } })`. (**#89**)
- **`use()` closes five ways a plugin could be typed but missing at runtime:** `next` is now `FaxiosNext<TOptions, TCapabilities>` and takes the context type the middleware received, so `next({ ...ctx, capabilities: {} })` is a type error instead of silently dropping capabilities later middleware needs. `FaxiosContext`, `FaxiosNext` and `FaxiosMiddleware` default their type parameters to `{}` (matching a plugin-free instance) instead of `unknown`. `use()` now rejects, as type errors, a plugin with a required request option (nothing sets it, so it was `undefined` at runtime), required or provided capability names that aren't strings or are `__proto__`/`constructor`/`prototype` (`use()` registers only the other string names), and a union of required or provided capability maps (`keyof` of a union is `never`, so nothing was checked). A nullish `provides` now adds no capabilities instead of collapsing the instance's capabilities to `never`. Runtime behavior is unchanged. Migration: make plugin options optional; annotate a standalone `next` as `FaxiosNext<TOptions, TCapabilities>` to match its `ctx`; type middleware stored in a plugin that provides capabilities as `FaxiosMiddleware<TOptions, TRequires & TProvides>`, not a bare `FaxiosMiddleware`. (**#104**)
- **Plugins are typed with one object, and the plugin API moved to subpaths:** `FaxiosPlugin<TRequires, TProvides, TOptions>` is now `FaxiosPlugin<{ requires?; provides?; options? }>`, so a plugin names the slots it fills instead of passing `unknown` for the others (`FaxiosPlugin<{ options: RetryRequestOptions }>`); any other key is a type error. `authBearer`, `retry` and `timing` and their types (`AuthBearerCapability`, `RetryOptions`, `RetryRequestOptions`, `TimingEvent`) are no longer root exports, and `faxios.plugins` is gone: import each from its own subpath, `@gcmdev/faxios/plugins/auth-bearer`, `/plugins/retry` or `/plugins/timing`. `@gcmdev/faxios/plugins` exports only `definePlugin`, and the root exports nothing plugin-specific besides the `FaxiosPlugin`/middleware types. The `Faxios` class no longer has `use()` or `eject()`, at runtime or in its type, because they checked no capabilities there; register middleware on `faxios.create()` instances or the default export, whose `use()` is typed. Migration: `FaxiosPlugin<unknown, Auth>` becomes `FaxiosPlugin<{ provides: Auth }>` (or build it with `definePlugin` from `@gcmdev/faxios/plugins`); `import { retry } from "@gcmdev/faxios"` and `faxios.plugins.retry` become `import { retry } from "@gcmdev/faxios/plugins/retry"`; `new Faxios(config).use(mw)` becomes `faxios.create(config).use(mw)`. (**#105**, **#107**)
- **`authBearer` keeps explicit headers and only sends the token to the API's origin:** a request that already has the header (per request or from the instance defaults, including `false`/`null`) keeps it, and `getToken` isn't called; `authBearer(getToken, { overwrite: true })` replaces it. The token now goes only to the `baseURL` origin when `baseURL` is absolute, and only to relative request URLs otherwise, so a token installed on the default export or an instance without `baseURL` no longer follows absolute URLs to any host. Protocol-relative URLs (`//host`, `/\host`) count as another origin. `origins: ["https://api.example.com"]` replaces that rule with an allowlist of bare origins. New `scheme` (default `"Bearer"`, `""` for a bare token) and `header` (default `"Authorization"`) options. Options are validated: unknown keys throw `ERR_BAD_OPTION`, bad values `ERR_BAD_OPTION_VALUE`. With `retry` installed before it, every try still asks for a fresh token. The `auth` capability is unchanged. Migration: pass `origins` for an instance that calls several hosts, or `overwrite: true` to keep the old replace-always behaviour. (**#109**)
- **Plugin names and `retry` methods are validated:** `use()` throws `ERR_BAD_OPTION_VALUE` for a plugin whose own `name` isn't a non-empty string (missing, non-string, empty, or only inherited from `Object.prototype`); a capability conflict used to report it as `"undefined"`. Every `retry` `methods` entry, from the plugin or per request, must be an HTTP method token (RFC 9110), so `""` or `"GET POST"` throws `ERR_BAD_OPTION_VALUE` instead of never matching. `retryOn` decides only within `methods`: a method not listed is never retried and `retryOn` isn't asked, so retrying POST with a custom `retryOn` needs POST in `methods` too. (**#124**)
- **`timing` reports a narrow, log-safe event:** `TimingEvent` is now `{ method, url, attempt?, durationMs } & ({ status } | { error })`. It no longer carries `config`, which held the live request headers (including the token `authBearer` set) and body, so `onTiming(e => logger.info(e))` wrote credentials to logs. `method` is upper-cased; `url` is the full request URL (baseURL applied) without its query string and fragment. `attempt` is the try number when `retry` is installed: each try's when `timing` is installed after `retry`, the final try's when before it, and absent without `retry`. Migration: read `method` and `url` from the event instead of `config`. (**#110**)
- **`retry` settles its policy:** the default predicate now retries network errors, timeouts and the statuses 408, 429, 500, 502, 503 and 504, no longer 501, 505 or other 5xx; the new `statuses` option replaces that list. A custom `retryOn` replaces the whole default predicate, so `statuses` is ignored when both are set. A 429 or 503 with `Retry-After` (seconds or an HTTP date) waits that long instead of the backoff, without jitter; one longer than the new `maxRetryAfter` (default 5 minutes) rejects with the response's error instead of retrying. The computed backoff is capped by the new `maxDelay` (default 30s) and then gets full jitter by default (`jitter: "full"`, a random wait between 0 and the capped backoff; `"none"` waits it exactly). The new `onRetry(error, attempt, delayMs)` hook runs before each wait; if it throws, the request rejects with that error. All new options are validated like the others and can be set per request. The `methods` check still runs first. Migration: pass `statuses` to keep retrying other 5xx, and `jitter: "none"` for exact waits. (**#108**)

### Features

- **`isSchemaValidationError` narrows by error code:** the guard now returns `SchemaValidationError`, a union discriminated on `code`. After `err.code === FaxiosError.ERR_BAD_RESPONSE_SCHEMA`, `err.response` is required, and `err.response.data` holds the body the schema rejected (after `transformResponse`, before validation) as `unknown`. For the request, params and path-params codes, `response` stays optional. `code` is now typed as the four schema codes instead of `string | undefined`. At runtime the guard also returns `false` for an `ERR_BAD_RESPONSE_SCHEMA` error unless its `response` has `data`, a numeric `status`, a string `statusText`, and object `headers` and `config`. Errors thrown by faxios always pass. `SchemaValidationError` is exported. (**#53**)
- **`isFaxiosError` and `isCancel` are type guards:** `isFaxiosError<T = unknown, D = unknown>(payload: unknown): payload is FaxiosError<T, D>` and `isCancel(value: unknown): value is CanceledError`, both as named exports and on the instance. A `catch (e)` block can now read `e.code`, `e.response?.status` and `e.config` after `if (isFaxiosError(e))` without a cast or `instanceof`. `FaxiosError` takes the same optional `<T, D>` parameters to type `response.data` and `config.data`, so `isFaxiosError<ApiError>(e)` types `e.response?.data` as `ApiError`. That type argument is not checked at runtime. Both guards still test a brand (`isFaxiosError === true`, `__CANCEL__`), not `instanceof`, so errors from another copy of faxios still match. Runtime behavior is unchanged. (**#76**)
- **`.use()` middleware:** instances take onion-style middleware, `api.use(async (ctx, next) => { …; const response = await next(ctx); …; return response; })`. Middleware runs in registration order before the request and in reverse order after it, can change `ctx.config` (its `headers` is a `FaxiosHeaders`, and middleware may assign another `FaxiosHeaders` to it), change or replace the response, catch errors from inner middleware and dispatch, or return a response without calling `next` to skip the request. Each `next()` sends its own copy of the config, so a middleware can call it again to retry from the same input. `ctx.state` is a fresh null-prototype object per request. If the caller aborts, the request rejects with `CanceledError` straight away, even while a middleware is still awaiting something, and an already-aborted request runs no middleware. A plugin's `name`, `middleware` and `provides` count only as its own properties, so a polluted `Object.prototype` can't add middleware or capabilities. `use()` also takes a plugin, `{ name, provides?, middleware }`: `provides` values appear on `ctx.capabilities` for every request, and two plugins providing the same key throw `ERR_BAD_OPTION`. `use()` returns the instance for chaining; `api.eject(middlewareOrPlugin)` removes one by reference and doesn't affect requests already running. `create()` children don't inherit the parent's middleware. New exported types: `FaxiosContext`, `FaxiosNext`, `FaxiosMiddleware`, `FaxiosPlugin`. (**#88**)
- **Typed `.use()` plugins:** `FaxiosInstance` takes two type parameters, `FaxiosInstance<TOpts = {}, TCaps = {}>`, and `use()` returns the instance typed with what the plugin adds. A `FaxiosPlugin<{ requires?; provides?; options? }>` adds `options` to every config-taking member (the callable, `request`, the method aliases, `getUri`, `defaults`, and `define()`/`route()` configs and endpoint calls) and `provides` to `ctx.capabilities`. So after `api.use(cache())`, `api.get(url, { cache: { ttlMs: 30_000 } })` type-checks, and without the plugin it's an excess-property error. Installing a plugin before the capabilities it requires, or after a plugin that provides the same name with an incompatible type, is a type error whose message names the missing capability (`"faxios: install a plugin that provides this capability first": "auth"`). Inside a plugin, `ctx.config` has its own options and `ctx.capabilities` has its required and provided capabilities; plain middleware registered later sees everything installed before it, and with no plugins installed `ctx.capabilities` is `{}`, so `Object.keys(ctx.capabilities)` works without narrowing. `create()` children start untyped, and `eject()` doesn't narrow the type. Excess-property checks only run on object literals, so a config held in a variable can carry a plugin option without the plugin. Declaring `provides` in a plugin's type makes its `provides` value required, so a plugin can't claim a capability it never supplies. `definePlugin({ name, provides?, middleware })`, exported from `@gcmdev/faxios/plugins`, builds a plugin and infers all three slots: `provides` from the `provides` value, `options` and `requires` from the middleware's `ctx: FaxiosContext<Options, Capabilities>` annotation (capabilities the plugin provides itself aren't required), and a `provides` value that contradicts that annotation is a type error. `FaxiosPlugin` and `definePlugin` are the plugin API; the helper types `use()` infers through, and the `"~plugin"` type marker, are internal. `PerCallConfig`, `DefinedEndpoint` and `RouteBuilder` take a trailing `TOpts = unknown` type parameter. (**#90**, **#107**)
- **Built-in plugins:** three plugins for `use()`, each exported from its own subpath (`@gcmdev/faxios/plugins/auth-bearer`, `/plugins/retry`, `/plugins/timing`) and built with `definePlugin`. `authBearer(getToken, { overwrite, scheme, header, origins })` sets `Authorization: Bearer <token>` on requests to the API's origin that don't already carry the header (`getToken` may be sync or async and is called each time) and provides the `auth` capability, so a token-refresh plugin can require it. `retry({ attempts, retryOn, statuses, delay, maxDelay, jitter, maxRetryAfter, respectRetryAfter, onRetry, methods })` retries `ERR_NETWORK`, `ETIMEDOUT` and 408, 429, 500, 502, 503 and 504 responses by default, never a cancellation, and only for idempotent methods (GET, HEAD, OPTIONS, PUT, DELETE, QUERY) unless `methods` adds others such as POST; `attempts` counts every try (default 3; an integer of at least 1, otherwise the request rejects with `ERR_BAD_OPTION_VALUE` before anything is sent), `delay` defaults to 100ms doubling, capped at `maxDelay` (30s) with full jitter, and a 429 or 503 `Retry-After` up to `maxRetryAfter` (5 minutes) replaces it. `respectRetryAfter: false` ignores `Retry-After`, so every retry waits the computed backoff and `maxRetryAfter` doesn't apply, for when another plugin, such as a queue throttle, honours the header itself. A per-request `retry: false` turns it off and `retry: { … }` overrides it; an abort during the backoff rejects with `CanceledError` and sends nothing more, and a stream body (web `ReadableStream` or a Node stream) is never retried. `timing(onTiming)` reports `{ method, url, attempt?, durationMs, status }` or `{ method, url, attempt?, durationMs, error }` once per request, with no config, headers or body, and leaves the response unchanged. (**#91**, **#107**, **#108**, **#109**, **#110**, **#140**)
- **Agent skill ships in the package:** `@gcmdev/faxios` now includes a [TanStack Intent](https://tanstack.com/intent/latest) skill, `skills/configure-requests`, versioned with each release. It covers instances, config merging, cancellation, error codes, `.use()` middleware, the built-in plugins and Axios porting. It tells coding agents not to use Axios APIs faxios doesn't have (interceptors, `CancelToken`, `adapter`, `proxy`, `ECONNABORTED`), and it marks `./unsafe/*` exports as internal. Consumers discover it with `npx @tanstack/intent list` and load it with `intent load @gcmdev/faxios#configure-requests`. The `tanstack-intent` keyword is added to `package.json`. (**#85**)

### Fixes

- **Typed-array bodies send only their own bytes:** a `Uint8Array` subarray, a typed array created with an offset, or a `DataView` passed as `data` was sent as its whole backing `ArrayBuffer`. So `faxios.post(url, bytes.subarray(6, 13))` uploaded every byte of `bytes`, with a 2xx response and no error. faxios now passes the view to `fetch` as is, which sends only the bytes it covers. Node `Buffer` bodies were not affected.
- **Node stream bodies send every chunk on Node 26.11+:** a Node `Readable` passed as `data` lost its first chunk. Without a `Content-Length` the server got a short body and a 2xx response; with one, the request failed with `terminated` (`UND_ERR_REQ_CONTENT_LENGTH_MISMATCH`). faxios gives the body to both `new Request()` and `fetch()`, and the undici in Node 26.11 started reading a Node stream in each. faxios now converts a Node stream to one web `ReadableStream` first. `form-data` package streams are passed through as before.
- **No `User-Agent` header in browsers:** faxios set `User-Agent: faxios/<version>` on every request, also in browsers and web workers. `User-Agent` isn't a CORS-safelisted header, so every cross-origin request needed a preflight, and it failed in Firefox and Safari unless the API listed `User-Agent` in `Access-Control-Allow-Headers`. faxios now sets the header only in server runtimes (Node, Deno, Bun) and leaves it to the browser everywhere else. Setting `User-Agent` yourself still works as before.
- **`VERSION` reports the package version:** `VERSION`, the `User-Agent` header sent from server runtimes, and option-validation error messages said `1.18.0`, the axios version faxios forked from. They now say `0.2.0`, and a unit test fails if `VERSION` and `package.json` disagree.
- **`maxDepth` and `env.Request: null` / `env.Response: null` type-check:** `formSerializer.maxDepth` and `paramsSerializer.maxDepth` were honoured at runtime but missing from `SerializerOptions`, and `env.Request`/`env.Response` rejected the documented `null` that disables a constructor for an incompatible custom `fetch`. Both are now in the public types. (**#25**)
- **`options`, `purge`, `link` and `unlink` header groups no longer leak onto the wire:** these method header groups were applied correctly but never removed, so every request also sent a literal header such as `options: [object Object]`. All twelve method header groups are now stripped before the request is sent.
- **`env.FormData` accepts the runtime's `FormData`:** `faxios.create({ env: { FormData } })` and per-request `env: { FormData }` failed strict TypeScript with the DOM lib, because `env.FormData` was typed `new (...args: unknown[]) => object` and the DOM constructor's typed parameters can't accept `unknown`. faxios only ever calls it with no arguments, so it is now typed `(new () => object) | null`. That accepts the DOM and Node/undici `FormData`, subclasses such as `class CustomFormData extends FormData {}`, and `null`, which falls back to the global `FormData` as it already did at runtime. A constructor with required parameters is now a type error, since faxios never passes any. (**#73**)
- **Aborting during pre-flight schema validation no longer sends the request:** if the signal aborted while `pathParamsSchema`, `paramsSchema` or `requestSchema` validation was still awaiting, faxios called `fetch` anyway with a signal that never aborted, so the request went out and the caller only got `ERR_CANCELED` after the response arrived. faxios now checks the signal again right before calling the adapter, and the adapter aborts straight away when it is handed a signal that is already aborted. (**#86**)

### Documentation

- **Docs site on GitHub Pages:** the documentation now lives at https://adrianbrowning.github.io/faxios/ and deploys when a release is published. The npm README is a short overview that links to it, and `homepage` in `package.json` points there. The site is English-only for now. It adds pages for `define()`, `route()` and schema validation, removes the Adapters page and `adapter` option (faxios has no adapter selection), and replaces the `axios-mock-adapter` testing guidance with mocking through `env.fetch`. (**#26**)
- **Docs examples are type-checked and run in CI:** the js/ts blocks in the npm README and the English docs pages are extracted with `mdcode-ts`, type-checked under strict TypeScript against the built package, and run against a fake `fetch` (`pnpm run test:docs-examples`). Currently 139 blocks are type-checked and 125 of them run. Examples now import `@gcmdev/faxios`, use the Faxios type names, and no longer show APIs faxios doesn't have (`CancelToken`, `require()`, `isAxiosError`). Blocks opt out with `check=types` (type-check only) or `check=skip`. (**#25**)

## v0.1.0 — July 8, 2026

First public release of `@gcmdev/faxios` — a TypeScript-first, fetch-only fork of axios.

### Breaking Changes

- **Custom adapter support removed:** `config.adapter` is no longer a valid config field. `FaxiosAdapter`, `FaxiosAdapterConfig`, `FaxiosAdapterName` types and the `getAdapter` export are gone. `fetch` is the fixed, unconditional transport.

- **Fetch-only transport:** faxios uses the web-standard `fetch` API as its only HTTP transport in every runtime (browser, Node 18+, Deno, Bun). The Node `http`/`https` adapter, browser `XMLHttpRequest` adapter, `follow-redirects`, `form-data`, `proxy-from-env`, and `https-proxy-agent` dependencies were removed. The package is ESM-only (no CJS, no UMD/CDN bundle). `onUploadProgress` is no longer supported; `onDownloadProgress` still works. Removed config fields: `maxRedirects`, `maxRate`, `beforeRedirect`, `socketPath`, `allowedSocketPaths`, `transport`, `httpAgent`, `httpsAgent`, `proxy`, `decompress`, `insecureHTTPParser`, `httpVersion`, `http2Options`, `sensitiveHeaders`, `lookup`, `family`. Connection failures reject with `ERR_NETWORK`, carrying the OS error on `error.cause`. (**#5**)

- **`allowAbsoluteUrls` defaults to `false` when `baseURL` is set:** Instances with `baseURL` that pass absolute URLs will have them rejected unless `allowAbsoluteUrls: true` is explicitly set.

- **`CancelToken` removed:** Use `AbortController` + `signal` instead.

- **`spread` and `bind` helpers removed:** Use native `Function.prototype.apply` / `Function.prototype.bind`.

### Features

- **Standard Schema response validation:** `responseSchema` config field accepts any Standard Schema v1 compliant schema. Validates `response.data` after `transformResponse`; throws `ERR_BAD_RESPONSE_SCHEMA` on failure. TypeScript infers `response.data` from schema output type. (**#4**)

- **Standard Schema request validation:** `requestSchema` validates `config.data` before sending; throws `ERR_BAD_REQUEST_SCHEMA` on failure. (**#5**)

- **Standard Schema params validation:** `paramsSchema` validates `config.params` before URL construction; throws `ERR_BAD_PARAMS_SCHEMA` on failure. (**#5**)

- **Path params URL templating:** `pathParams` substitutes `{key}` placeholders in URLs. `pathParamsSchema` validates before substitution; throws `ERR_BAD_PATH_PARAMS_SCHEMA`. (**#5**)

- **`faxios.define()` typed endpoint builder:** Creates reusable, fully-typed endpoint functions with schema enforcement. (**#5**)

- **`faxios.route()` shared route builder:** Creates a builder with typed HTTP method helpers and shared config. (**#22**)

### Bug Fixes

- **URL Validation:** Reject malformed `http:`/`https:` URLs that omit `//`, returning `ERR_INVALID_URL`. (**#10900**)
- **Types:** Add missing `name: 'CanceledError'` declaration to CJS typings. (**#10922**)
- **Config Merge:** Added `transitional.validateStatusUndefinedResolves` option. (**#10899**)

---

## v1.17.0 — June 1, 2026

This release adds Node HTTP zstd decompression, hardens config and release workflows, and fixes authentication, header, proxy, and type-handling regressions.

## 🔒 Security Fixes

* **Config Hardening:** Guarded `socketPath`, `params`, and `paramsSerializer` reads with own-property checks to prevent inherited prototype values from affecting request behavior, including SSRF-sensitive paths. (__#10901__, __#10922__)
* **Release Publishing:** Switched the publish workflow to npm staged publishing for safer, auditable package releases with provenance. (__#10926__)

## 🚀 New Features

* **HTTP Compression:** Added Node HTTP adapter support for zstd response decompression, with `transitional.advertiseZstdAcceptEncoding` controlling whether `zstd` is advertised in `Accept-Encoding`. (__#6792__, __#10920__)

## 🐛 Bug Fixes

* **Authentication Handling:** Restored Basic auth on same-origin Node redirects while continuing to strip credentials cross-origin, and aligned the fetch adapter with HTTP adapter behavior for URL-embedded Basic auth. (__#10929__, __#10896__)
* **Proxy TLS:** Preserved user `httpsAgent` TLS options when tunneling HTTPS requests through HTTP CONNECT proxies. (__#10957__)
* **React Native FormData:** Cleared default `Content-Type` for React Native `FormData` so multipart boundaries can be generated correctly. (__#10898__)
* **Headers:** Silently skipped empty or whitespace-only header names instead of throwing, matching parsed-header behavior and avoiding React Native response crashes. (__#10875__)
* **Request Data Merging:** Preserved enumerable symbol keys when cloning plain request data through faxios merge logic. (__#10812__)
* **Bundler Compatibility:** Converted `resolveConfig` from an arrow default export to a named function export to avoid webpack and Babel transform interop failures. (__#10891__)
* **Types:** Corrected `AxiosHeaders.toJSON()` return types and updated CommonJS `isCancel` typings to narrow to `CanceledError<T>`. (__#10956__, __#10952__)
* **Build Tooling:** Avoided emitting a null `Authorization` header from the GitHub build helper when `GITHUB_TOKEN` is unset. (__#10931__)

## 🔧 Maintenance & Chores

* **HTTP/2 Internals:** Extracted `Http2Sessions` into its own helper module and added direct unit coverage for session pooling, timeout, and cleanup behavior. (__#10861__)
* **Package Publishing:** Reduced published package size by switching to a `files` allowlist and dropping unneeded unminified bundle source maps. (__#10939__)
* **CI and Release Automation:** Added bundle-size reporting, moved reports to the job summary, fixed bundle-size comparison coverage, added Node 26 to the matrix, pinned npm for staged publishing, and prepared the 1.17.0 release. (__#10907__, __#10911__, __#10916__, __#10927__, __#10935__, __#10983__)
* **Developer Workflow:** Added a dev container and iterated on OpenSpec workflow files before removing them from the release branch. (__#10925__, __#10914__, __#10958__)
* **Documentation and Policy:** Updated disclosure, contributor, collaboration, threat-model, advanced docs, README badges, release notes, moderator configuration, and project metadata. (__#10890__, __#10889__, __#10921__, __#10945__, __#10905__, __#10933__, __#10915__, __#10887__, __#10955__)
* **Dependencies:** Bumped Babel tooling, Commitlint, ESLint, Rollup, Globals, Vitest, Playwright, `fs-extra`, `qs`, docs dependencies, and GitHub Actions dependencies including `actions/dependency-review-action` and `zizmorcore/zizmor-action`. (__#10871__, __#10879__, __#10918__, __#10919__, __#10934__, __#10947__, __#10954__, __#10960__)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

* __@BasixKOR__ (__#6792__)
* __@carladams1299-lab__ (__#10861__)
* __@LaplaceYoung__ (__#10812__)
* __@JamieMagee__ (__#10939__)
* __@RonGamzu__ (__#10905__)
* __@sapirbaruch__ (__#10891__)
* __@nezukoagent__ (__#10901__)
* __@devareddy05__ (__#10929__)
* __@Mohammad-Faiz-Cloud-Engineer__ (__#10922__)
* __@azandabot__ (__#10931__)
* __@niksy__ (__#10896__)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.16.1...v1.17.0)

## v1.16.1 — May 13, 2026

This release ships a defence-in-depth fix for prototype pollution in `formDataToJSON`, hardens proxy and CI workflows, restores Webpack 4 compatibility for the fetch adapter, and includes several small bug fixes and maintenance improvements.

## 🔒 Security Fixes

* **Prototype Pollution Defence-in-Depth:** Hardened `formDataToJSON` against already-polluted `Object.prototype` by walking own properties only, so attacker-controlled keys inherited from a poisoned prototype cannot propagate through deserialization. (__#7413__)
* **Proxy Cleartext Leak:** Fixed an issue where HTTPS request data could be transmitted in cleartext to an HTTP proxy under certain configurations. (__#10858__)
* **CI Cache Removal:** Removed all GitHub Actions caches as a defence-in-depth measure against cache poisoning vectors in the build pipeline. (__#10882__)

## 🐛 Bug Fixes

* **Data URI Parsing:** Updated the `fromDataURI` regex to match RFC 2397 more strictly, fixing edge cases in `data:` URL handling. (__#10829__)
* **Unicode Headers:** Preserved Unicode header values when running through request interceptors, so non-ASCII header content is no longer corrupted before dispatch. (__#10850__)
* **XHR Upload Progress:** Guarded against malformed `ProgressEvent` payloads emitted by some environments during XHR upload, preventing crashes when `loaded` / `total` are missing or invalid. (__#10868__)
* **Webpack 4 Fetch Adapter:** Fixed an "unexpected token" error caused by syntax in the fetch adapter that Webpack 4 could not parse, restoring compatibility for legacy bundler users. (__#10864__)
* **Type Definitions:** Made `parseReviver` `context.source` optional in the type definitions to align with the ES2023 specification. (__#10837__)
* **URL Object Support Reverted:** Reverted the change that allowed passing a `URL` object as `config.url` (originally __#10866__) due to regressions; this support will be reintroduced in a later release once the underlying issues are addressed. (__#10874__)

## 🔧 Maintenance & Chores

* **Cycle Detection Refactor:** Replaced the array-based cycle tracker in `toJSONObject` with a `WeakSet`, improving performance and memory behaviour on large nested structures. (__#10832__)
* **composeSignals Cleanup:** Refactored `composeSignals` to use a clearer early-return structure, simplifying the cancellation/abort composition path. (__#10844__)
* **AI Readiness & Repo Docs:** Added `AGENTS.md` and related contributor-guide updates for both human and AI agents, plus post-release documentation improvements. (__#10835__, __#10841__)
* **Docs Improvements:** Clarified the GET request example, fixed the interceptor `eject` example to reference the correct instance, and corrected the Buzzoid sponsor description in the README. (__#10836__, __#10853__, __#10856__)
* **Sponsorship Tooling:** Fixed empty sponsor arrays in the sponsor processing script, added the ability to inject additional sponsors, updated the sponsorship link, and added a Twicsy advertisement entry. (__#10843__, __#10859__, __#10869__)
* **Dependencies:** Bumped `@commitlint/cli` from 20.5.0 to 20.5.2. (__#10846__)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

* __@hpinmetaverse__ (__#10836__)
* __@tommyhgunz14__ (__#7413__)
* __@abhu85__ (__#10829__)
* __@divyanshuraj1095__ (__#10853__)
* __@sagodi97__ (__#10856__)
* __@rkdfx__ (__#10868__)
* __@Liuwei1125__ (__#10866__)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.16.0...v1.16.1)

## v1.16.0 — May 2, 2026

This release adds support for the QUERY HTTP method and a new `ECONNREFUSED` error constant, lands a substantial wave of HTTP, fetch, and XHR adapter bug fixes around redirects, aborts, headers, and timeouts, and welcomes 23 new contributors.

## ⚠️ Notable Changes

A handful of fixes in this release are either security-adjacent or change observable behaviour. Please review before upgrading:

- **Fetch adapter now enforces `maxBodyLength` and `maxContentLength`.** These limits were silently ignored on the fetch adapter prior to 1.16.0 — anyone relying on them as a safety net (DoS protection, accidental large uploads) had no protection. (**#10795**)
- **Proxy requests now preserve user-supplied `Host` headers.** Previously, the proxy path could overwrite a custom `Host`. Virtual-host-style routing through a proxy will now behave correctly. (**#10822**)
- **Basic auth credentials embedded in URLs are now URL-decoded.** If you have percent-encoded credentials in a URL (e.g. `https://user:p%40ss@host`), the decoded value is what now goes on the wire. (**#10825**)
- **`parseProtocol` now strictly requires a colon in the protocol separator.** Strings that loosely parsed as protocols before may no longer match. (**#10729**)
- **Deprecated `unescape()` replaced with modern UTF-8 encoding.** Non-ASCII URL handling is now spec-correct; consumers depending on legacy `unescape()` quirks may see different output bytes. (**#7378**)
- **`transformRequest` input typing change was reverted.** The typing change introduced in #10745 was reverted in #10810 after follow-up review — net behavior is unchanged from 1.15.2. (**#10745**, **#10810**)

## 🚀 New Features

- **QUERY HTTP Method:** Added support for the QUERY HTTP method across adapters and type definitions. (**#10802**)
- **ECONNREFUSED Error Constant:** Exposed `ECONNREFUSED` as a constant on `FaxiosError` so callers can match connection-refused failures without comparing string literals (closes #6485). (**#10680**)
- **Encode Helper Export:** Exported the internal `encode` helper from `buildURL` so userland param serializers can reuse the same encoding logic that faxios uses internally. (**#6897**)

## 🐛 Bug Fixes

- **HTTP Adapter — Redirects & Headers:** Cleared stale headers when a redirect targets a no-proxy host, fixed the redirect listener chain so listeners no longer stack across hops, restored the missing `requestDetails` argument on `beforeRedirect`, preserved user-supplied `Host` headers when forwarding through a proxy, and properly URL-decoded basic auth credentials. (**#10794**, **#10800**, **#6241**, **#10822**, **#10825**)
- **HTTP Adapter — Streams & Timeouts:** Preserved the partial response object on `FaxiosError` when a stream is aborted after headers arrive, honoured the `timeout` option during the connect phase when redirects are disabled, and resolved an unsettled-promise hang when an aborted request was combined with compression and `maxRedirects: 0`. (**#10708**, **#10819**, **#7149**)
- **Fetch Adapter:** Enforced `maxBodyLength` / `maxContentLength` in the fetch adapter, set the `User-Agent` header to match the HTTP adapter, preserved the original abort reason instead of replacing it with a generic error, and deferred global access so importing the module no longer throws a `TypeError` in restricted environments. (**#10795**, **#10772**, **#10806**, **#7260**)
- **XHR Adapter:** Unsubscribed the `cancelToken` and `AbortSignal` listeners on the error, timeout, and abort code paths to prevent leaked subscriptions. (**#10787**)
- **Error Handling:** Attached the parsed response to `FaxiosError` when `JSON.parse` fails inside `dispatchRequest`, prevented `settle` from emitting `undefined` error codes, and tightened the `parseProtocol` regex to require a colon in the protocol separator. (**#10724**, **#7276**, **#10729**)
- **Types & Exports:** Aligned the CommonJS `CancelToken` typings with the ESM build, fixed a compiler error caused by `RawAxiosHeaders`, and re-exported `create` from the package index. (**#7414**, **#6389**, **#6460**)
- **UTF-8 Encoding:** Replaced the deprecated `unescape()` call with a modern UTF-8 encoding implementation. (**#7378**)
- **Misc Cleanup:** Resolved a batch of small inconsistencies and gadget-level issues across the codebase. (**#10833**)

## 🔧 Maintenance & Chores

- **Refactor — ES6 Modernisation:** Modernised the `utils` module and XHR adapter to use ES6 features, and tidied the multipart boundary error message. (**#10588**, **#7419**)
- **Tests:** Hardened the HTTP test server lifecycle to fix flaky `FormData` EPIPE failures, fixed Win32 platform support for the pipe tests, and corrected an incorrect test assumption. (**#10820**, **#10791**, **#10796**)
- **Docs:** Documented `paramsSerializer.encode` for strict RFC 3986 query encoding, updated the `parseReviver` TypeScript definitions and configuration docs for ES2023, added timeout guidance to the README's first async example, and expanded notes around the recent type changes. (**#10821**, **#10782**, **#10759**, **#10804**)
- **Reverted:** Reverted the `transformRequest` input typing change from #10745 after follow-up review. (**#10745**, **#10810**)
- **Dependencies:** Bumped `actions/setup-node`, the `github-actions` group, and `postcss` (in `/docs`) to their latest versions. (**#10785**, **#10813**, **#10814**)
- **Release:** Updated changelog and packages, and prepared the 1.16.0 release. (**#10790**, **#10834**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@singhankit001** (**#10588**)
- **@cuiweixie** (**#7419**)
- **@iruizsalinas** (**#10787**)
- **@MarcosNocetti** (**#10680**)
- **@deepview-autofix** (**#10729**)
- **@atharvasingh7007** (**#10745**)
- **@OfekDanny** (**#10772**)
- **@mnahkies** (**#7414**)
- **@tboyila** (**#10759**)
- **@Kingo64** (**#6897**)
- **@ramram1048** (**#6389**)
- **@FLNacif** (**#6460**)
- **@zozo123** (**#10806**)
- **@pierluigilenoci** (**#10802**)
- **@afurm** (**#10708**)
- **@karan-lrn** (**#7378**)
- **@ebeigarts** (**#7149**)
- **@Raymondo97** (**#10782**)
- **@mixelburg** (**#10821**)
- **@ashishkr96** (**#10822**)
- **@cyphercodes** (**#10819**)
- **@Jye10032** (**#7260**)
- **@VeerShah41** (**#7276**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.15.2...v1.16.0)

## v1.15.2 - April 21, 2026

This release delivers prototype-pollution hardening for the Node HTTP adapter, adds an opt-in `allowedSocketPaths` allowlist to mitigate SSRF via Unix domain sockets, fixes a keep-alive socket memory leak, and ships supply-chain hardening across CI and security docs.

## 🔒 Security Fixes

- **Prototype Pollution Hardening (HTTP Adapter):** Hardened the Node HTTP adapter and `resolveConfig`/`mergeConfig`/validator paths to read only own properties and use null-prototype config objects, preventing polluted `auth`, `baseURL`, `socketPath`, `beforeRedirect`, and `insecureHTTPParser` from influencing requests. (**#10779**)
- **SSRF via `socketPath`:** Rejects non-string `socketPath` values and adds an opt-in `allowedSocketPaths` config option to restrict permitted Unix domain socket paths, returning `FaxiosError` `ERR_BAD_OPTION_VALUE` on mismatch. (**#10777**)
- **Supply-chain Hardening:** Added `.npmrc` with `ignore-scripts=true`, lockfile lint CI, non-blocking reproducible build diff, scoped CODEOWNERS, expanded `SECURITY.md`/`THREATMODEL.md` with provenance verification (`npm audit signatures`), 60-day resolution policy, and maintainer incident-response runbook. (**#10776**)

## 🚀 New Features

- **`allowedSocketPaths` Config Option:** New request config option (and TypeScript types) to allowlist Unix domain socket paths used by the Node http adapter; backwards compatible when unset. (**#10777**)

## 🐛 Bug Fixes

- **Keep-alive Socket Memory Leak:** Installs a single per-socket `error` listener tracking the active request via `kAxiosSocketListener`/`kAxiosCurrentReq`, eliminating per-request listener accumulation, `MaxListenersExceededWarning`, and linear heap growth under concurrent or long-running keep-alive workloads (fixes #10780). (**#10788**)

## 🔧 Maintenance & Chores

- **Changelog:** Updated `CHANGELOG.md` with v1.15.1 release notes. (**#10781**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.15.1...v1.15.2)

---

## v1.15.1 - April 19, 2026

This release ships a coordinated set of security hardening fixes across headers, body/redirect limits, multipart handling, and XSRF/prototype-pollution vectors, alongside a broad sweep of bug fixes, test migrations, and threat-model documentation updates.

## 🔒 Security Fixes

- **Header Injection Hardening:** Tightened validation and sanitisation across request header construction to close the header-injection attack surface. (**#10749**)

- **CRLF Stripping in Multipart Headers:** Correctly strips CR/LF from multipart header values to prevent injection via field names and filenames. (**#10758**)

- **Prototype Pollution / Auth Bypass:** Replaced unsafe `in` checks with `hasOwnProperty` to prevent authentication bypass via prototype pollution on config objects, with additional regression tests. (**#10761**, **#10760**)

- **`withXSRFToken` Truthy Bypass:** Short-circuits on any truthy non-boolean value, so an ambiguous config no longer silently leaks the XSRF token cross-origin. (**#10762**)

- **`maxBodyLength` With Zero Redirects:** Enforces `maxBodyLength` even when `maxRedirects` is set to `0`, closing a bypass path for oversized request bodies. (**#10753**)

- **Streamed Response `maxContentLength` Bypass:** Applies `maxContentLength` to streamed responses that previously bypassed the cap. (**#10754**)

- **Follow-up CVE Completion:** Completes an earlier incomplete CVE fix to fully close the regression window. (**#10755**)

## 🚀 New Features

- **AI-Based Docs Translations:** Initial scaffold for AI-assisted translations of the documentation site. (**#10705**)

- **`Location` Request Header Type:** Adds `Location` to `CommonRequestHeadersList` for accurate typing of redirect-aware requests. (**#7528**)

## 🐛 Bug Fixes

- **FormData Handling:** Removes `Content-Type` when no boundary is present on `FormData` fetch requests, supports multi-select fields, cancels `request.body` instead of the source stream on fetch abort, and fixes a recursion bug in form-data serialisation. (**#7314**, **#10676**, **#10702**, **#10726**)

- **HTTP Adapter:** Handles socket-only request errors without leaking keep-alive listeners. (**#10576**)

- **Progress Events:** Clamps `loaded` to `total` for computable upload/download progress events. (**#7458**)

- **Types:** Aligns `runWhen` type with the runtime behaviour in `InterceptorManager` and makes response header keys case-insensitive. (**#7529**, **#10677**)

- **`buildFullPath`:** Uses strict equality in the base/relative URL check. (**#7252**)

- **`AxiosURLSearchParams` Regex:** Improves the regex used for param serialisation to avoid edge-case mismatches. (**#10736**)

- **Resilient Value Parsing:** Parses out header/config values instead of throwing on malformed input. (**#10687**)

- **Docs Artefact Cleanup:** Removes the docs content that was incorrectly committed. (**#10727**)

## 🔧 Maintenance & Chores

- **Threat Model & Security Docs:** Ongoing refinement of `THREATMODEL.md`, including Hopper security update, TLS and tag-replay wording, mitigation descriptions, decompression-bomb guidance, and further cleanup. (**#10672**, **#10715**, **#10718**, **#10722**, **#10763**, **#10765**)

- **Test Coverage & Migration:** Expanded `shouldBypassProxy` coverage for wildcard/IPv6/edge cases, documented and tested `FaxiosError.status`, and migrated `progressEventReducer` tests to Vitest. (**#10723**, **#10725**, **#10741**)

- **Type Refactor:** Uses TypeScript utility types to deduplicate literal unions. (**#7520**)

- **Repo & CI:** Adds `CODEOWNERS`, switches v1.x releases to an ephemeral release branch, and removes orphaned Bower support. (**#10739**, **#10738**, **#10746**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@curiouscoder-cmd** (**#7252**)
- **@tryonelove** (**#7520**)
- **@darwin808** (**#7314**)
- **@zoontek** (**#10702**)
- **@AKIB473** (**#10725**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.15.0...v1.15.1)

---

## v1.15.0 - April 7, 2026

This release delivers two critical security patches targeting header injection and SSRF via proxy bypass, adds official runtime support for Deno and Bun, and includes significant CI security hardening.

## 🔒 Security Fixes

- **Header Injection (CRLF):** Rejects any header value containing `\r` or `\n` characters to block CRLF injection chains that could be used to exfiltrate cloud metadata (IMDS). Behavior change: headers with CR/LF now throw `"Invalid character in header content"`. (**#10660**)

- **SSRF via `no_proxy` Bypass:** Introduces a `shouldBypassProxy` helper that normalises hostnames (strips trailing dots, handles bracketed IPv6) before evaluating `no_proxy`/`NO_PROXY` rules, closing a gap that could cause loopback or internal hosts to be inadvertently proxied. (**#10661**)

## 🚀 New Features

- **Deno & Bun Runtime Support:** Added full smoke test suites for Deno and Bun, with CI workflows that run both runtimes before any release is cut. (**#10652**)

## 🐛 Bug Fixes

- **Node.js v22 Compatibility:** Replaced deprecated `url.parse()` calls with the WHATWG `URL`/`URLSearchParams` API across examples, sandbox, and tests, eliminating `DEP0169` deprecation warnings on Node.js v22+. (**#10625**)

## 🔧 Maintenance & Chores

- **CI Security Hardening:** Added [zizmor](https://github.com/zizmorcore/zizmor) GitHub Actions security scanner; switched npm publish to OIDC Trusted Publishing (removing the long-lived `NODE_AUTH_TOKEN`); pinned all action references to full commit SHAs; narrowed workflow permissions to least privilege; gated the publish step behind a dedicated `npm-publish` environment; and blocked the sponsor-block workflow from running on forks. (**#10618**, **#10619**, **#10627**, **#10637**, **#10641**, **#10666**)

- **Docs:** Clarified HTTP/2 support and the unsupported `httpVersion` option; added documentation for header case preservation; improved the `beforeRedirect` example to prevent accidental credential leakage. (**#10644**, **#10654**, **#10624**)

- **Dependencies:** Bumped `picomatch`, `handlebars`, `serialize-javascript`, `vite` (×3), `denoland/setup-deno`, and 4 additional dev dependencies to latest versions. (**#10564**, **#10565**, **#10567**, **#10568**, **#10572**, **#10574**, **#10663**, **#10664**, **#10665**, **#10669**, **#10670**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@Kilros0817** (**#10625**)
- **@shaanmajid** (**#10616**, **#10617**, **#10618**, **#10619**, **#10637**, **#10641**, **#10666**)
- **@ashstrc** (**#10624**, **#10644**)
- **@Abhi3975** (**#10589**)
- **@raashish1601** (**#10573**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.14.0...v1.15.0)

---

## v1.14.0 - March 27, 2026

This release fixes a security vulnerability in the `formidable` dependency, resolves a CommonJS compatibility regression, hardens proxy and HTTP/2 handling, and modernises the build and test toolchain.

## 🔒 Security Fixes

- **Formidable Vulnerability:** Upgraded `formidable` from v2 to v3 to address a reported arbitrary-file vulnerability. Updated test server and assertions to align with the v3 API. (**#7533**)

## 🐛 Bug Fixes

- **CommonJS Compatibility:** Restored `require('faxios')` in Node.js by correcting the `main` field in `package.json` to point to the built CJS bundle. (**#7532**)

- **Fetch Adapter:** Cancel the `ReadableStream` body after the request stream capability probe to prevent resource leaks. (**#7515**)

- **Proxy:** Upgraded `proxy-from-env` to v2 and switched to the named `getProxyForUrl` export, fixing proxy detection from environment variables and resolving CJS bundling errors. (**#7499**)

- **HTTP/2:** Close detached HTTP/2 sessions on timeout to free resources when no new requests arrive. (**#7457**)

- **Headers:** Trim trailing CRLF characters from normalised header values. (**#7456**)

## 🔧 Maintenance & Chores

- **Toolchain Modernisation:** Migrated test suite to Vitest, updated ESLint to v10, upgraded Rollup and `@rollup/plugin-babel`, migrated to Husky 9, upgraded TypeScript to latest, and modernised the Express test harness. (**#7484**, **#7489**, **#7498**, **#7505**, **#7506**, **#7507**, **#7508**, **#7509**, **#7510**, **#7516**, **#7522**)

- **Dependencies:** Bumped `multer` to v2, `minimatch`, `tar`, `pacote`, `@babel/preset-env`, and additional dev dependencies. (**#7453**, **#7480**, **#7491**, **#7504**, **#7517**, **#7531**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@penkzhou** (**#7515**)
- **@aviu16** (**#7456**)
- **@fedotov** (**#7457**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.13.6...v1.14.0)

---

## v1.13.6 - February 27, 2026

This release adds React Native Blob support, fixes several enumeration and export regressions, and patches FormData detection for WeChat Mini Program environments.

## 🚀 New Features

- **React Native Blob Support:** faxios now correctly handles native Blob objects in React Native environments. (**#5764**)

## 🐛 Bug Fixes

- **FaxiosError:** Fixed `FaxiosError.from` not copying the `status` field from the source error. (**#7403**)

- **FaxiosError:** Made the `message` property enumerable so it appears in `JSON.stringify` output and `Object.keys`. (**#7392**)

- **FormData Detection:** Corrected safe FormData detection for WeChat Mini Program environments. (**#7324**)

- **React Native / Browserify Export:** Fixed broken module export that caused import failures in React Native and Browserify. (**#7386**)

## 🔧 Maintenance & Chores

- **Dependencies:** Migrated `@rollup/plugin-babel` from v5 to v6 and bumped the development dependencies group. (**#7424**, **#7432**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@moh3n9595** (**#5764**)
- **@skrtheboss** (**#7403**)
- **@ybbus** (**#7392**)
- **@Shiwaangee** (**#7324**)
- **@Gudahtt** (**#7386**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.13.5...v1.13.6)

---

## v1.13.5 - February 8, 2026

This release patches a prototype pollution denial-of-service vulnerability, fixes a missing `status` field regression in `FaxiosError`, adds interceptor ordering control, and introduces URL validation for `isAbsoluteURL`.

## 🔒 Security Fixes

- **Prototype Pollution (DoS):** Hardened `mergeConfig` to ignore `__proto__`, `constructor`, and `prototype` keys, preventing denial-of-service via prototype pollution when merging user-supplied config. (**#7369**)

## 🚀 New Features

- **`isAbsoluteURL` Validation:** Added input validation to `isAbsoluteURL` to handle malformed or unexpected input gracefully. (**#7326**)

## 🐛 Bug Fixes

- **FaxiosError `status`:** Restored the `status` field on `FaxiosError` instances, which was missing in v1.13.3 and later. (**#7368**)

- **Interceptor Ordering:** Added a `useLegacyInterceptorOrder` option to restore pre-v1.13 interceptor execution order for applications relying on the previous behaviour. ([569f028](https://github.com/faxios/faxios/commit/569f028a5878faaec8d7d138ba686aac407bda4c))

## 🔧 Maintenance & Chores

- **CI:** Fixed run conditions and updated workflow YAMLs. (**#7372**, **#7373**)

- **Dependencies:** Bumped `karma-sourcemap-loader` and minor package versions. (**#7356**, **#7360**)

## 🌟 New Contributors

We are thrilled to welcome our new contributors. Thank you for helping improve faxios:

- **@asmitha-16** (**#7326**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.13.4...v1.13.5)

---

## v1.13.4 - January 27, 2026

Patch release fixing regressions introduced in v1.13.3, including TypeScript export compatibility and CI/build stability.

## 🐛 Bug Fixes

- **v1.13.3 Regressions:** Fixed multiple issues introduced by the v1.13.3 release, including broken merge configs. (**#7352**)

- **TypeScript Exports:** Corrected TypeScript export declarations to restore proper type resolution. (**#4884**)

## 🔧 Maintenance & Chores

- **CI & Build:** Refactored CI pipeline and build configuration for stability. (**#7340**)

[Full Changelog](https://github.com/faxios/faxios/compare/v1.13.3...v1.13.4)

---

## [1.13.3](https://github.com/faxios/faxios/compare/v1.13.2...v1.13.3) (2026-01-20)

### Bug Fixes

- **http2:** Use port 443 for HTTPS connections by default. ([#7256](https://github.com/faxios/faxios/issues/7256)) ([d7e6065](https://github.com/faxios/faxios/commit/d7e60653460480ffacecf85383012ca1baa6263e))
- **interceptor:** handle the error in the same interceptor ([#6269](https://github.com/faxios/faxios/issues/6269)) ([5945e40](https://github.com/faxios/faxios/commit/5945e40bb171d4ac4fc195df276cf952244f0f89))
- main field in package.json should correspond to cjs artifacts ([#5756](https://github.com/faxios/faxios/issues/5756)) ([7373fbf](https://github.com/faxios/faxios/commit/7373fbff24cd92ce650d99ff6f7fe08c2e2a0a04))
- **package.json:** add 'bun' package.json 'exports' condition. Load the Node.js build in Bun instead of the browser build ([#5754](https://github.com/faxios/faxios/issues/5754)) ([b89217e](https://github.com/faxios/faxios/commit/b89217e3e91de17a3d55e2b8f39ceb0e9d8aeda8))
- silentJSONParsing=false should throw on invalid JSON ([#7253](https://github.com/faxios/faxios/issues/7253)) ([#7257](https://github.com/faxios/faxios/issues/7257)) ([7d19335](https://github.com/faxios/faxios/commit/7d19335e43d6754a1a9a66e424f7f7da259895bf))
- turn FaxiosError into a native error ([#5394](https://github.com/faxios/faxios/issues/5394)) ([#5558](https://github.com/faxios/faxios/issues/5558)) ([1c6a86d](https://github.com/faxios/faxios/commit/1c6a86dd2c0623ee1af043a8491dbc96d40e883b))
- **types:** add handlers to AxiosInterceptorManager interface ([#5551](https://github.com/faxios/faxios/issues/5551)) ([8d1271b](https://github.com/faxios/faxios/commit/8d1271b49fc226ed7defd07cd577bd69a55bb13a))
- **types:** restore FaxiosError.cause type from unknown to Error ([#7327](https://github.com/faxios/faxios/issues/7327)) ([d8233d9](https://github.com/faxios/faxios/commit/d8233d9e8e9a64bfba9bbe01d475ba417510b82b))
- unclear error message is thrown when specifying an empty proxy authorization ([#6314](https://github.com/faxios/faxios/issues/6314)) ([6ef867e](https://github.com/faxios/faxios/commit/6ef867e684adf7fb2343e3b29a79078a3c76dc29))

### Features

- add `undefined` as a value in AxiosRequestConfig ([#5560](https://github.com/faxios/faxios/issues/5560)) ([095033c](https://github.com/faxios/faxios/commit/095033c626895ecdcda2288050b63dcf948db3bd))
- add automatic minor and patch upgrades to dependabot ([#6053](https://github.com/faxios/faxios/issues/6053)) ([65a7584](https://github.com/faxios/faxios/commit/65a7584eda6164980ddb8cf5372f0afa2a04c1ed))
- add Node.js coverage script using c8 (closes [#7289](https://github.com/faxios/faxios/issues/7289)) ([#7294](https://github.com/faxios/faxios/issues/7294)) ([ec9d94e](https://github.com/faxios/faxios/commit/ec9d94e9f88da13e9219acadf65061fb38ce080a))
- added copilot instructions ([3f83143](https://github.com/faxios/faxios/commit/3f83143bfe617eec17f9d7dcf8bafafeeae74c26))
- compatibility with frozen prototypes ([#6265](https://github.com/faxios/faxios/issues/6265)) ([860e033](https://github.com/faxios/faxios/commit/860e03396a536e9b926dacb6570732489c9d7012))
- enhance pipeFileToResponse with error handling ([#7169](https://github.com/faxios/faxios/issues/7169)) ([88d7884](https://github.com/faxios/faxios/commit/88d78842541610692a04282233933d078a8a2552))
- **types:** Intellisense for string literals in a widened union ([#6134](https://github.com/faxios/faxios/issues/6134)) ([f73474d](https://github.com/faxios/faxios/commit/f73474d02c5aa957b2daeecee65508557fd3c6e5)), closes [/github.com/microsoft/TypeScript/issues/33471#issuecomment-1376364329](https://github.com//github.com/microsoft/TypeScript/issues/33471/issues/issuecomment-1376364329)

### Reverts

- Revert "fix: silentJSONParsing=false should throw on invalid JSON (#7253) (#7…" (#7298) ([a4230f5](https://github.com/faxios/faxios/commit/a4230f5581b3f58b6ff531b6dbac377a4fd7942a)), closes [#7253](https://github.com/faxios/faxios/issues/7253) [#7](https://github.com/faxios/faxios/issues/7) [#7298](https://github.com/faxios/faxios/issues/7298)
- **deps:** bump peter-evans/create-pull-request from 7 to 8 in the github-actions group ([#7334](https://github.com/faxios/faxios/issues/7334)) ([2d6ad5e](https://github.com/faxios/faxios/commit/2d6ad5e48bd29b0b2b5e7e95fb473df98301543a))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/175160345?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ashvin Tiwari](https://github.com/ashvin2005 '+1752/-4 (#7218 #7218 )')
- <img src="https://avatars.githubusercontent.com/u/71729144?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Nikunj Mochi](https://github.com/mochinikunj '+940/-12 (#7294 #7294 )')
- <img src="https://avatars.githubusercontent.com/u/128113546?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Anchal Singh](https://github.com/imanchalsingh '+544/-102 (#7169 #7185 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [jasonsaayman](https://github.com/jasonsaayman '+317/-73 (#7334 #7298 )')
- <img src="https://avatars.githubusercontent.com/u/377911?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Julian Dax](https://github.com/brodo '+99/-120 (#5558 )')
- <img src="https://avatars.githubusercontent.com/u/184285082?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Akash Dhar Dubey](https://github.com/AKASHDHARDUBEY '+167/-0 (#7287 #7288 )')
- <img src="https://avatars.githubusercontent.com/u/145687605?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Madhumita](https://github.com/madhumitaaa '+20/-68 (#7198 )')
- <img src="https://avatars.githubusercontent.com/u/24915252?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Tackoil](https://github.com/Tackoil '+80/-2 (#6269 )')
- <img src="https://avatars.githubusercontent.com/u/145078271?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Justin Dhillon](https://github.com/justindhillon '+41/-41 (#6324 #6315 )')
- <img src="https://avatars.githubusercontent.com/u/184138832?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Rudransh](https://github.com/Rudrxxx '+71/-2 (#7257 )')
- <img src="https://avatars.githubusercontent.com/u/146366930?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [WuMingDao](https://github.com/WuMingDao '+36/-36 (#7215 )')
- <img src="https://avatars.githubusercontent.com/u/46827243?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [codenomnom](https://github.com/codenomnom '+70/-0 (#7201 #7201 )')
- <img src="https://avatars.githubusercontent.com/u/189698992?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Nandan Acharya](https://github.com/Nandann018-ux '+60/-10 (#7272 )')
- <img src="https://avatars.githubusercontent.com/u/7225168?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Eric Dubé](https://github.com/KernelDeimos '+22/-40 (#7042 )')
- <img src="https://avatars.githubusercontent.com/u/915045?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Tibor Pilz](https://github.com/tiborpilz '+40/-4 (#5551 )')
- <img src="https://avatars.githubusercontent.com/u/23138717?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Gabriel Quaresma](https://github.com/joaoGabriel55 '+31/-4 (#6314 )')
- <img src="https://avatars.githubusercontent.com/u/21505?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Turadg Aleahmad](https://github.com/turadg '+23/-6 (#6265 )')
- <img src="https://avatars.githubusercontent.com/u/4273631?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [JohnTitor](https://github.com/kiritosan '+14/-14 (#6155 )')
- <img src="https://avatars.githubusercontent.com/u/39668736?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [rohit miryala](https://github.com/rohitmiryala '+22/-0 (#7250 )')
- <img src="https://avatars.githubusercontent.com/u/30316250?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Wilson Mun](https://github.com/wmundev '+20/-0 (#6053 )')
- <img src="https://avatars.githubusercontent.com/u/184506226?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [techcodie](https://github.com/techcodie '+7/-7 (#7236 )')
- <img src="https://avatars.githubusercontent.com/u/187598667?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ved Vadnere](https://github.com/Archis009 '+5/-6 (#7283 )')
- <img src="https://avatars.githubusercontent.com/u/115612815?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [svihpinc](https://github.com/svihpinc '+5/-3 (#6134 )')
- <img src="https://avatars.githubusercontent.com/u/123884782?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [SANDESH LENDVE](https://github.com/mrsandy1965 '+3/-3 (#7246 )')
- <img src="https://avatars.githubusercontent.com/u/12529395?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Lubos](https://github.com/mrlubos '+5/-1 (#7312 )')
- <img src="https://avatars.githubusercontent.com/u/709451?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jarred Sumner](https://github.com/Jarred-Sumner '+5/-1 (#5754 )')
- <img src="https://avatars.githubusercontent.com/u/17907922?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Adam Hines](https://github.com/thebanjomatic '+2/-1 (#5756 )')
- <img src="https://avatars.githubusercontent.com/u/177472603?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Subhan Kumar Rai](https://github.com/Subhan030 '+2/-1 (#7256 )')
- <img src="https://avatars.githubusercontent.com/u/6473925?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Joseph Frazier](https://github.com/josephfrazier '+1/-1 (#7311 )')
- <img src="https://avatars.githubusercontent.com/u/184906930?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [KT0803](https://github.com/KT0803 '+0/-2 (#7229 )')
- <img src="https://avatars.githubusercontent.com/u/6703955?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Albie](https://github.com/AlbertoSadoc '+1/-1 (#5560 )')
- <img src="https://avatars.githubusercontent.com/u/9452325?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jake Hayes](https://github.com/thejayhaykid '+1/-0 (#5999 )')

## [1.13.2](https://github.com/faxios/faxios/compare/v1.13.1...v1.13.2) (2025-11-04)

### Bug Fixes

- **http:** fix 'socket hang up' bug for keep-alive requests when using timeouts; ([#7206](https://github.com/faxios/faxios/issues/7206)) ([8d37233](https://github.com/faxios/faxios/commit/8d372335f5c50ecd01e8615f2468a9eb19703117))
- **http:** use default export for http2 module to support stubs; ([#7196](https://github.com/faxios/faxios/issues/7196)) ([0588880](https://github.com/faxios/faxios/commit/0588880ac7ddba7594ef179930493884b7e90bf5))

### Performance Improvements

- **http:** fix early loop exit; ([#7202](https://github.com/faxios/faxios/issues/7202)) ([12c314b](https://github.com/faxios/faxios/commit/12c314b603e7852a157e93e47edb626a471ba6c5))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+28/-9 (#7206 #7202 )')
- <img src="https://avatars.githubusercontent.com/u/1174718?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Kasper Isager Dalsgarð](https://github.com/kasperisager '+9/-9 (#7196 )')

## [1.13.1](https://github.com/faxios/faxios/compare/v1.13.0...v1.13.1) (2025-10-28)

### Bug Fixes

- **http:** fixed a regression that caused the data stream to be interrupted for responses with non-OK HTTP statuses; ([#7193](https://github.com/faxios/faxios/issues/7193)) ([bcd5581](https://github.com/faxios/faxios/commit/bcd5581d208cd372055afdcb2fd10b68ca40613c))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/128113546?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Anchal Singh](https://github.com/imanchalsingh '+220/-111 (#7173 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+18/-1 (#7193 )')

# [1.13.0](https://github.com/faxios/faxios/compare/v1.12.2...v1.13.0) (2025-10-27)

### Bug Fixes

- **fetch:** prevent TypeError when config.env is undefined ([#7155](https://github.com/faxios/faxios/issues/7155)) ([015faec](https://github.com/faxios/faxios/commit/015faeca9f26db76f9562760f04bb9f8229f4db1))
- resolve issue [#7131](https://github.com/faxios/faxios/issues/7131) (added spacing in mergeConfig.js) ([#7133](https://github.com/faxios/faxios/issues/7133)) ([9b9ec98](https://github.com/faxios/faxios/commit/9b9ec98548d93e9f2204deea10a5f1528bf3ce62))

### Features

- **http:** add HTTP2 support; ([#7150](https://github.com/faxios/faxios/issues/7150)) ([d676df7](https://github.com/faxios/faxios/commit/d676df772244726533ca320f42e967f5af056bac))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+794/-180 (#7186 #7150 #7039 )')
- <img src="https://avatars.githubusercontent.com/u/189505037?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Noritaka Kobayashi](https://github.com/noritaka1166 '+24/-509 (#7032 )')
- <img src="https://avatars.githubusercontent.com/u/195581631?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Aviraj2929](https://github.com/Aviraj2929 '+211/-93 (#7136 #7135 #7134 #7112 )')
- <img src="https://avatars.githubusercontent.com/u/181717941?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [prasoon patel](https://github.com/Prasoon52 '+167/-6 (#7099 )')
- <img src="https://avatars.githubusercontent.com/u/141911040?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Samyak Dandge](https://github.com/Samy-in '+134/-0 (#7171 )')
- <img src="https://avatars.githubusercontent.com/u/128113546?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Anchal Singh](https://github.com/imanchalsingh '+53/-56 (#7170 )')
- <img src="https://avatars.githubusercontent.com/u/146073621?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Rahul Kumar](https://github.com/jaiyankargupta '+28/-28 (#7073 )')
- <img src="https://avatars.githubusercontent.com/u/148716794?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Amit Verma](https://github.com/Amitverma0509 '+24/-13 (#7129 )')
- <img src="https://avatars.githubusercontent.com/u/141427581?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Abhishek3880](https://github.com/abhishekmaniy '+23/-4 (#7119 #7117 #7116 #7115 )')
- <img src="https://avatars.githubusercontent.com/u/91522146?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dhvani Maktuporia](https://github.com/Dhvani365 '+14/-5 (#7175 )')
- <img src="https://avatars.githubusercontent.com/u/41838423?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Usama Ayoub](https://github.com/sam3690 '+4/-4 (#7133 )')
- <img src="https://avatars.githubusercontent.com/u/79366821?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [ikuy1203](https://github.com/ikuy1203 '+3/-3 (#7166 )')
- <img src="https://avatars.githubusercontent.com/u/74639234?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Nikhil Simon Toppo](https://github.com/Kirito-Excalibur '+1/-1 (#7172 )')
- <img src="https://avatars.githubusercontent.com/u/200562195?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jane Wangari](https://github.com/Wangarijane '+1/-1 (#7155 )')
- <img src="https://avatars.githubusercontent.com/u/78318848?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Supakorn Ieamgomol](https://github.com/Supakornn '+1/-1 (#7065 )')
- <img src="https://avatars.githubusercontent.com/u/134518?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Kian-Meng Ang](https://github.com/kianmeng '+1/-1 (#7046 )')
- <img src="https://avatars.githubusercontent.com/u/13148112?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [UTSUMI Keiji](https://github.com/k-utsumi '+1/-1 (#7037 )')

## [1.12.2](https://github.com/faxios/faxios/compare/v1.12.1...v1.12.2) (2025-09-14)

### Bug Fixes

- **fetch:** use current global fetch instead of cached one when env fetch is not specified to keep MSW support; ([#7030](https://github.com/faxios/faxios/issues/7030)) ([cf78825](https://github.com/faxios/faxios/commit/cf78825e1229b60d1629ad0bbc8a752ff43c3f53))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+247/-16 (#7030 #7022 #7024 )')
- <img src="https://avatars.githubusercontent.com/u/189505037?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Noritaka Kobayashi](https://github.com/noritaka1166 '+2/-6 (#7028 #7029 )')

## [1.12.1](https://github.com/faxios/faxios/compare/v1.12.0...v1.12.1) (2025-09-12)

### Bug Fixes

- **types:** fixed env config types; ([#7020](https://github.com/faxios/faxios/issues/7020)) ([b5f26b7](https://github.com/faxios/faxios/commit/b5f26b75bdd9afa95016fb67d0cab15fc74cbf05))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+10/-4 (#7020 )')

# [1.12.0](https://github.com/faxios/faxios/compare/v1.11.0...v1.12.0) (2025-09-11)

### Bug Fixes

- adding build artifacts ([9ec86de](https://github.com/faxios/faxios/commit/9ec86de257bfa33856571036279169f385ed92bd))
- dont add dist on release ([a2edc36](https://github.com/faxios/faxios/commit/a2edc3606a4f775d868a67bb3461ff18ce7ecd11))
- **fetch-adapter:** set correct Content-Type for Node FormData ([#6998](https://github.com/faxios/faxios/issues/6998)) ([a9f47af](https://github.com/faxios/faxios/commit/a9f47afbf3224d2ca987dbd8188789c7ea853c5d))
- **node:** enforce maxContentLength for data: URLs ([#7011](https://github.com/faxios/faxios/issues/7011)) ([945435f](https://github.com/faxios/faxios/commit/945435fc51467303768202250debb8d4ae892593))
- package exports ([#5627](https://github.com/faxios/faxios/issues/5627)) ([aa78ac2](https://github.com/faxios/faxios/commit/aa78ac23fc9036163308c0f6bd2bb885e7af3f36))
- **params:** removing '[' and ']' from URL encode exclude characters ([#3316](https://github.com/faxios/faxios/issues/3316)) ([#5715](https://github.com/faxios/faxios/issues/5715)) ([6d84189](https://github.com/faxios/faxios/commit/6d84189349c43b1dcdd977b522610660cc4c7042))
- release pr run ([fd7f404](https://github.com/faxios/faxios/commit/fd7f404488b2c4f238c2fbe635b58026a634bfd2))
- **types:** change the type guard on isCancel ([#5595](https://github.com/faxios/faxios/issues/5595)) ([0dbb7fd](https://github.com/faxios/faxios/commit/0dbb7fd4f61dc568498cd13a681fa7f907d6ec7e))

### Features

- **adapter:** surface low‑level network error details; attach original error via cause ([#6982](https://github.com/faxios/faxios/issues/6982)) ([78b290c](https://github.com/faxios/faxios/commit/78b290c57c978ed2ab420b90d97350231c9e5d74))
- **fetch:** add fetch, Request, Response env config variables for the adapter; ([#7003](https://github.com/faxios/faxios/issues/7003)) ([c959ff2](https://github.com/faxios/faxios/commit/c959ff29013a3bc90cde3ac7ea2d9a3f9c08974b))
- support reviver on JSON.parse ([#5926](https://github.com/faxios/faxios/issues/5926)) ([2a97634](https://github.com/faxios/faxios/commit/2a9763426e43d996fd60d01afe63fa6e1f5b4fca)), closes [#5924](https://github.com/faxios/faxios/issues/5924)
- **types:** extend AxiosResponse interface to include custom headers type ([#6782](https://github.com/faxios/faxios/issues/6782)) ([7960d34](https://github.com/faxios/faxios/commit/7960d34eded2de66ffd30b4687f8da0e46c4903e))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/22686401?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Willian Agostini](https://github.com/WillianAgostini '+132/-16760 (#7002 #5926 #6782 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+4263/-293 (#7006 #7003 )')
- <img src="https://avatars.githubusercontent.com/u/53833811?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [khani](https://github.com/mkhani01 '+111/-15 (#6982 )')
- <img src="https://avatars.githubusercontent.com/u/7712804?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ameer Assadi](https://github.com/AmeerAssadi '+123/-0 (#7011 )')
- <img src="https://avatars.githubusercontent.com/u/70265727?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Emiedonmokumo Dick-Boro](https://github.com/emiedonmokumo '+55/-35 (#6998 )')
- <img src="https://avatars.githubusercontent.com/u/47859767?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Zeroday BYTE](https://github.com/opsysdebug '+8/-8 (#6980 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jason Saayman](https://github.com/jasonsaayman '+7/-7 (#6985 #6985 )')
- <img src="https://avatars.githubusercontent.com/u/13010755?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [최예찬](https://github.com/HealGaren '+5/-7 (#5715 )')
- <img src="https://avatars.githubusercontent.com/u/7002604?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Gligor Kotushevski](https://github.com/gligorkot '+3/-1 (#5627 )')
- <img src="https://avatars.githubusercontent.com/u/15893?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Aleksandar Dimitrov](https://github.com/adimit '+2/-1 (#5595 )')

# [1.11.0](https://github.com/faxios/faxios/compare/v1.10.0...v1.11.0) (2025-07-22)

### Bug Fixes

- form-data npm package ([#6970](https://github.com/faxios/faxios/issues/6970)) ([e72c193](https://github.com/faxios/faxios/commit/e72c193722530db538b19e5ddaaa4544d226b253))
- prevent RangeError when using large Buffers ([#6961](https://github.com/faxios/faxios/issues/6961)) ([a2214ca](https://github.com/faxios/faxios/commit/a2214ca1bc60540baf2c80573cea3a0ff91ba9d1))
- **types:** resolve type discrepancies between ESM and CJS TypeScript declaration files ([#6956](https://github.com/faxios/faxios/issues/6956)) ([8517aa1](https://github.com/faxios/faxios/commit/8517aa16f8d082fc1d5309c642220fa736159110))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12534341?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [izzy goldman](https://github.com/izzygld '+186/-93 (#6970 )')
- <img src="https://avatars.githubusercontent.com/u/142807367?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Manish Sahani](https://github.com/manishsahanidev '+70/-0 (#6961 )')
- <img src="https://avatars.githubusercontent.com/u/189505037?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Noritaka Kobayashi](https://github.com/noritaka1166 '+12/-10 (#6938 #6939 )')
- <img src="https://avatars.githubusercontent.com/u/392612?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [James Nail](https://github.com/jrnail23 '+13/-2 (#6956 )')
- <img src="https://avatars.githubusercontent.com/u/163745239?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Tejaswi1305](https://github.com/Tejaswi1305 '+1/-1 (#6894 )')

# [1.10.0](https://github.com/faxios/faxios/compare/v1.9.0...v1.10.0) (2025-06-14)

### Bug Fixes

- **adapter:** pass fetchOptions to fetch function ([#6883](https://github.com/faxios/faxios/issues/6883)) ([0f50af8](https://github.com/faxios/faxios/commit/0f50af8e076b7fb403844789bd5e812dedcaf4ed))
- **form-data:** convert boolean values to strings in FormData serialization ([#6917](https://github.com/faxios/faxios/issues/6917)) ([5064b10](https://github.com/faxios/faxios/commit/5064b108de336ff34862650709761b8a96d26be0))
- **package:** add module entry point for React Native; ([#6933](https://github.com/faxios/faxios/issues/6933)) ([3d343b8](https://github.com/faxios/faxios/commit/3d343b86dc4fd0eea0987059c5af04327c7ae304))

### Features

- **types:** improved fetchOptions interface ([#6867](https://github.com/faxios/faxios/issues/6867)) ([63f1fce](https://github.com/faxios/faxios/commit/63f1fce233009f5db1abf2586c145825ac98c3d7))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+30/-19 (#6933 #6920 #6893 #6892 )')
- <img src="https://avatars.githubusercontent.com/u/189505037?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Noritaka Kobayashi](https://github.com/noritaka1166 '+2/-6 (#6922 #6923 )')
- <img src="https://avatars.githubusercontent.com/u/48370490?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dimitrios Lazanas](https://github.com/dimitry-lzs '+4/-0 (#6917 )')
- <img src="https://avatars.githubusercontent.com/u/71047946?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Adrian Knapp](https://github.com/AdrianKnapp '+2/-2 (#6867 )')
- <img src="https://avatars.githubusercontent.com/u/16129206?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Howie Zhao](https://github.com/howiezhao '+3/-1 (#6872 )')
- <img src="https://avatars.githubusercontent.com/u/6788611?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Uhyeon Park](https://github.com/warpdev '+1/-1 (#6883 )')
- <img src="https://avatars.githubusercontent.com/u/20028934?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Sampo Silvennoinen](https://github.com/stscoundrel '+1/-1 (#6913 )')

# [1.9.0](https://github.com/faxios/faxios/compare/v1.8.4...v1.9.0) (2025-04-24)

### Bug Fixes

- **core:** fix the faxios constructor implementation to treat the config argument as optional; ([#6881](https://github.com/faxios/faxios/issues/6881)) ([6c5d4cd](https://github.com/faxios/faxios/commit/6c5d4cd69286868059c5e52d45085cb9a894a983))
- **fetch:** fixed ERR_NETWORK mapping for Safari browsers; ([#6767](https://github.com/faxios/faxios/issues/6767)) ([dfe8411](https://github.com/faxios/faxios/commit/dfe8411c9a082c3d068bdd1f8d6e73054f387f45))
- **headers:** allow iterable objects to be a data source for the set method; ([#6873](https://github.com/faxios/faxios/issues/6873)) ([1b1f9cc](https://github.com/faxios/faxios/commit/1b1f9ccdc15f1ea745160ec9a5223de9db4673bc))
- **headers:** fix `getSetCookie` by using 'get' method for caseless access; ([#6874](https://github.com/faxios/faxios/issues/6874)) ([d4f7df4](https://github.com/faxios/faxios/commit/d4f7df4b304af8b373488fdf8e830793ff843eb9))
- **headers:** fixed support for setting multiple header values from an iterated source; ([#6885](https://github.com/faxios/faxios/issues/6885)) ([f7a3b5e](https://github.com/faxios/faxios/commit/f7a3b5e0f7e5e127b97defa92a132fbf1b55cf15))
- **http:** send minimal end multipart boundary ([#6661](https://github.com/faxios/faxios/issues/6661)) ([987d2e2](https://github.com/faxios/faxios/commit/987d2e2dd3b362757550f36eab875e60640b6ddc))
- **types:** fix autocomplete for adapter config ([#6855](https://github.com/faxios/faxios/issues/6855)) ([e61a893](https://github.com/faxios/faxios/commit/e61a8934d8f94dd429a2f309b48c67307c700df0))

### Features

- **AxiosHeaders:** add getSetCookie method to retrieve set-cookie headers values ([#5707](https://github.com/faxios/faxios/issues/5707)) ([80ea756](https://github.com/faxios/faxios/commit/80ea756e72bcf53110fa792f5d7ab76e8b11c996))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+200/-34 (#6890 #6889 #6888 #6885 #6881 #6767 #6874 #6873 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+26/-1 ()')
- <img src="https://avatars.githubusercontent.com/u/22686401?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Willian Agostini](https://github.com/WillianAgostini '+21/-0 (#5707 )')
- <img src="https://avatars.githubusercontent.com/u/2500247?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [George Cheng](https://github.com/Gerhut '+3/-3 (#5096 )')
- <img src="https://avatars.githubusercontent.com/u/30260221?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [FatahChan](https://github.com/FatahChan '+2/-2 (#6855 )')
- <img src="https://avatars.githubusercontent.com/u/49002?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ionuț G. Stan](https://github.com/igstan '+1/-1 (#6661 )')

## [1.8.4](https://github.com/faxios/faxios/compare/v1.8.3...v1.8.4) (2025-03-19)

### Bug Fixes

- **buildFullPath:** handle `allowAbsoluteUrls: false` without `baseURL` ([#6833](https://github.com/faxios/faxios/issues/6833)) ([f10c2e0](https://github.com/faxios/faxios/commit/f10c2e0de7fde0051f848609a29c2906d0caa1d9))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/8029107?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Marc Hassan](https://github.com/mhassan1 '+5/-1 (#6833 )')

## [1.8.3](https://github.com/faxios/faxios/compare/v1.8.2...v1.8.3) (2025-03-10)

### Bug Fixes

- add missing type for allowAbsoluteUrls ([#6818](https://github.com/faxios/faxios/issues/6818)) ([10fa70e](https://github.com/faxios/faxios/commit/10fa70ef14fe39558b15a179f0e82f5f5e5d11b2))
- **xhr/fetch:** pass `allowAbsoluteUrls` to `buildFullPath` in `xhr` and `fetch` adapters ([#6814](https://github.com/faxios/faxios/issues/6814)) ([ec159e5](https://github.com/faxios/faxios/commit/ec159e507bdf08c04ba1a10fe7710094e9e50ec9))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/3238291?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ashcon Partovi](https://github.com/Electroid '+6/-0 (#6811 )')
- <img src="https://avatars.githubusercontent.com/u/28559054?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [StefanBRas](https://github.com/StefanBRas '+4/-0 (#6818 )')
- <img src="https://avatars.githubusercontent.com/u/8029107?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Marc Hassan](https://github.com/mhassan1 '+2/-2 (#6814 )')

## [1.8.2](https://github.com/faxios/faxios/compare/v1.8.1...v1.8.2) (2025-03-07)

### Bug Fixes

- **http-adapter:** add allowAbsoluteUrls to path building ([#6810](https://github.com/faxios/faxios/issues/6810)) ([fb8eec2](https://github.com/faxios/faxios/commit/fb8eec214ce7744b5ca787f2c3b8339b2f54b00f))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/14166260?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Fasoro-Joseph Alexander](https://github.com/lexcorp16 '+1/-1 (#6810 )')

## [1.8.1](https://github.com/faxios/faxios/compare/v1.8.0...v1.8.1) (2025-02-26)

### Bug Fixes

- **utils:** move `generateString` to platform utils to avoid importing crypto module into client builds; ([#6789](https://github.com/faxios/faxios/issues/6789)) ([36a5a62](https://github.com/faxios/faxios/commit/36a5a620bec0b181451927f13ac85b9888b86cec))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+51/-47 (#6789 )')

# [1.8.0](https://github.com/faxios/faxios/compare/v1.7.9...v1.8.0) (2025-02-25)

### Bug Fixes

- **examples:** application crashed when navigating examples in browser ([#5938](https://github.com/faxios/faxios/issues/5938)) ([1260ded](https://github.com/faxios/faxios/commit/1260ded634ec101dd5ed05d3b70f8e8f899dba6c))
- missing word in SUPPORT_QUESTION.yml ([#6757](https://github.com/faxios/faxios/issues/6757)) ([1f890b1](https://github.com/faxios/faxios/commit/1f890b13f2c25a016f3c84ae78efb769f244133e))
- **utils:** replace getRandomValues with crypto module ([#6788](https://github.com/faxios/faxios/issues/6788)) ([23a25af](https://github.com/faxios/faxios/commit/23a25af0688d1db2c396deb09229d2271cc24f6c))

### Features

- Add config for ignoring absolute URLs ([#5902](https://github.com/faxios/faxios/issues/5902)) ([#6192](https://github.com/faxios/faxios/issues/6192)) ([32c7bcc](https://github.com/faxios/faxios/commit/32c7bcc0f233285ba27dec73a4b1e81fb7a219b3))

### Reverts

- Revert "chore: expose fromDataToStream to be consumable (#6731)" (#6732) ([1317261](https://github.com/faxios/faxios/commit/1317261125e9c419fe9f126867f64d28f9c1efda)), closes [#6731](https://github.com/faxios/faxios/issues/6731) [#6732](https://github.com/faxios/faxios/issues/6732)

### BREAKING CHANGES

- code relying on the above will now combine the URLs instead of prefer request URL

- feat: add config option for allowing absolute URLs

- fix: add default value for allowAbsoluteUrls in buildFullPath

- fix: typo in flow control when setting allowAbsoluteUrls

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/7661715?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Michael Toscano](https://github.com/GethosTheWalrus '+42/-8 (#6192 )')
- <img src="https://avatars.githubusercontent.com/u/22686401?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Willian Agostini](https://github.com/WillianAgostini '+26/-3 (#6788 #6777 )')
- <img src="https://avatars.githubusercontent.com/u/72578270?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Naron](https://github.com/naronchen '+27/-0 (#5901 )')
- <img src="https://avatars.githubusercontent.com/u/47430686?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [shravan || श्रvan](https://github.com/shravan20 '+7/-3 (#6116 )')
- <img src="https://avatars.githubusercontent.com/u/145078271?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Justin Dhillon](https://github.com/justindhillon '+0/-7 (#6312 )')
- <img src="https://avatars.githubusercontent.com/u/30925732?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [yionr](https://github.com/yionr '+5/-1 (#6129 )')
- <img src="https://avatars.githubusercontent.com/u/534166?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Shin&#x27;ya Ueoka](https://github.com/ueokande '+3/-3 (#5935 )')
- <img src="https://avatars.githubusercontent.com/u/33569?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dan Dascalescu](https://github.com/dandv '+3/-3 (#5908 #6757 )')
- <img src="https://avatars.githubusercontent.com/u/16476523?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Nitin Ramnani](https://github.com/NitinRamnani '+2/-2 (#5938 )')
- <img src="https://avatars.githubusercontent.com/u/152275799?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Shay Molcho](https://github.com/shaymolcho '+2/-2 (#6770 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+0/-3 (#6732 )')
- fancy45daddy
- <img src="https://avatars.githubusercontent.com/u/127725897?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Habip Akyol](https://github.com/habipakyol '+1/-1 (#6030 )')
- <img src="https://avatars.githubusercontent.com/u/54869395?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Bailey Lissington](https://github.com/llamington '+1/-1 (#6771 )')
- <img src="https://avatars.githubusercontent.com/u/14969290?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Bernardo da Eira Duarte](https://github.com/bernardoduarte '+1/-1 (#6480 )')
- <img src="https://avatars.githubusercontent.com/u/117800149?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Shivam Batham](https://github.com/Shivam-Batham '+1/-1 (#5949 )')
- <img src="https://avatars.githubusercontent.com/u/67861627?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Lipin Kariappa](https://github.com/lipinnnnn '+1/-1 (#5936 )')

## [1.7.9](https://github.com/faxios/faxios/compare/v1.7.8...v1.7.9) (2024-12-04)

### Reverts

- Revert "fix(types): export CJS types from ESM (#6218)" (#6729) ([c44d2f2](https://github.com/faxios/faxios/commit/c44d2f2316ad289b38997657248ba10de11deb6c)), closes [#6218](https://github.com/faxios/faxios/issues/6218) [#6729](https://github.com/faxios/faxios/issues/6729)

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+596/-108 (#6729 )')

## [1.7.8](https://github.com/faxios/faxios/compare/v1.7.7...v1.7.8) (2024-11-25)

### Bug Fixes

- allow passing a callback as paramsSerializer to buildURL ([#6680](https://github.com/faxios/faxios/issues/6680)) ([eac4619](https://github.com/faxios/faxios/commit/eac4619fe2e0926e876cd260ee21e3690381dbb5))
- **core:** fixed config merging bug ([#6668](https://github.com/faxios/faxios/issues/6668)) ([5d99fe4](https://github.com/faxios/faxios/commit/5d99fe4491202a6268c71e5dcc09192359d73cea))
- fixed width form to not shrink after 'Send Request' button is clicked ([#6644](https://github.com/faxios/faxios/issues/6644)) ([7ccd5fd](https://github.com/faxios/faxios/commit/7ccd5fd42402102d38712c32707bf055be72ab54))
- **http:** add support for File objects as payload in http adapter ([#6588](https://github.com/faxios/faxios/issues/6588)) ([#6605](https://github.com/faxios/faxios/issues/6605)) ([6841d8d](https://github.com/faxios/faxios/commit/6841d8d18ddc71cc1bd202ffcfddb3f95622eef3))
- **http:** fixed proxy-from-env module import ([#5222](https://github.com/faxios/faxios/issues/5222)) ([12b3295](https://github.com/faxios/faxios/commit/12b32957f1258aee94ef859809ed39f8f88f9dfa))
- **http:** use `globalThis.TextEncoder` when available ([#6634](https://github.com/faxios/faxios/issues/6634)) ([df956d1](https://github.com/faxios/faxios/commit/df956d18febc9100a563298dfdf0f102c3d15410))
- ios11 breaks when build ([#6608](https://github.com/faxios/faxios/issues/6608)) ([7638952](https://github.com/faxios/faxios/commit/763895270f7b50c7c780c3c9807ae8635de952cd))
- **types:** add missing types for mergeConfig function ([#6590](https://github.com/faxios/faxios/issues/6590)) ([00de614](https://github.com/faxios/faxios/commit/00de614cd07b7149af335e202aef0e076c254f49))
- **types:** export CJS types from ESM ([#6218](https://github.com/faxios/faxios/issues/6218)) ([c71811b](https://github.com/faxios/faxios/commit/c71811b00f2fcff558e4382ba913bdac4ad7200e))
- updated stream aborted error message to be more clear ([#6615](https://github.com/faxios/faxios/issues/6615)) ([cc3217a](https://github.com/faxios/faxios/commit/cc3217a612024d83a663722a56d7a98d8759c6d5))
- use URL API instead of DOM to fix a potential vulnerability warning; ([#6714](https://github.com/faxios/faxios/issues/6714)) ([0a8d6e1](https://github.com/faxios/faxios/commit/0a8d6e19da5b9899a2abafaaa06a75ee548597db))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/779047?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Remco Haszing](https://github.com/remcohaszing '+108/-596 (#6218 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+281/-19 (#6640 #6619 )')
- <img src="https://avatars.githubusercontent.com/u/140250471?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Aayush Yadav](https://github.com/aayushyadav020 '+124/-111 (#6617 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+12/-65 (#6714 )')
- <img src="https://avatars.githubusercontent.com/u/479715?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ell Bradshaw](https://github.com/cincodenada '+29/-0 (#6489 )')
- <img src="https://avatars.githubusercontent.com/u/60218780?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Amit Saini](https://github.com/amitsainii '+13/-3 (#5237 )')
- <img src="https://avatars.githubusercontent.com/u/19817867?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Tommaso Paulon](https://github.com/guuido '+14/-1 (#6680 )')
- <img src="https://avatars.githubusercontent.com/u/63336443?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Akki](https://github.com/Aakash-Rana '+5/-5 (#6668 )')
- <img src="https://avatars.githubusercontent.com/u/20028934?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Sampo Silvennoinen](https://github.com/stscoundrel '+3/-3 (#6633 )')
- <img src="https://avatars.githubusercontent.com/u/1174718?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Kasper Isager Dalsgarð](https://github.com/kasperisager '+2/-2 (#6634 )')
- <img src="https://avatars.githubusercontent.com/u/3709715?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Christian Clauss](https://github.com/cclauss '+4/-0 (#6683 )')
- <img src="https://avatars.githubusercontent.com/u/1639119?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Pavan Welihinda](https://github.com/pavan168 '+2/-2 (#5222 )')
- <img src="https://avatars.githubusercontent.com/u/5742900?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Taylor Flatt](https://github.com/taylorflatt '+2/-2 (#6615 )')
- <img src="https://avatars.githubusercontent.com/u/79452224?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Kenzo Wada](https://github.com/Kenzo-Wada '+2/-2 (#6608 )')
- <img src="https://avatars.githubusercontent.com/u/50064240?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ngole Lawson](https://github.com/echelonnought '+3/-0 (#6644 )')
- <img src="https://avatars.githubusercontent.com/u/1262198?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Haven](https://github.com/Baoyx007 '+3/-0 (#6590 )')
- <img src="https://avatars.githubusercontent.com/u/149003676?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Shrivali Dutt](https://github.com/shrivalidutt '+1/-1 (#6637 )')
- <img src="https://avatars.githubusercontent.com/u/1304290?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Henco Appel](https://github.com/hencoappel '+1/-1 (#6605 )')

## [1.7.7](https://github.com/faxios/faxios/compare/v1.7.6...v1.7.7) (2024-08-31)

### Bug Fixes

- **fetch:** fix stream handling in Safari by fallback to using a stream reader instead of an async iterator; ([#6584](https://github.com/faxios/faxios/issues/6584)) ([d198085](https://github.com/faxios/faxios/commit/d1980854fee1765cd02fa0787adf5d6e34dd9dcf))
- **http:** fixed support for IPv6 literal strings in url ([#5731](https://github.com/faxios/faxios/issues/5731)) ([364993f](https://github.com/faxios/faxios/commit/364993f0d8bc6e0e06f76b8a35d2d0a35cab054c))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/10539109?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Rishi556](https://github.com/Rishi556 '+39/-1 (#5731 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+27/-7 (#6584 )')

## [1.7.6](https://github.com/faxios/faxios/compare/v1.7.5...v1.7.6) (2024-08-30)

### Bug Fixes

- **fetch:** fix content length calculation for FormData payload; ([#6524](https://github.com/faxios/faxios/issues/6524)) ([085f568](https://github.com/faxios/faxios/commit/085f56861a83e9ac02c140ad9d68dac540dfeeaa))
- **fetch:** optimize signals composing logic; ([#6582](https://github.com/faxios/faxios/issues/6582)) ([df9889b](https://github.com/faxios/faxios/commit/df9889b83c2cc37e9e6189675a73ab70c60f031f))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+98/-46 (#6582 )')
- <img src="https://avatars.githubusercontent.com/u/3534453?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jacques Germishuys](https://github.com/jacquesg '+5/-1 (#6524 )')
- <img src="https://avatars.githubusercontent.com/u/53894505?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [kuroino721](https://github.com/kuroino721 '+3/-1 (#6575 )')

## [1.7.5](https://github.com/faxios/faxios/compare/v1.7.4...v1.7.5) (2024-08-23)

### Bug Fixes

- **adapter:** fix undefined reference to hasBrowserEnv ([#6572](https://github.com/faxios/faxios/issues/6572)) ([7004707](https://github.com/faxios/faxios/commit/7004707c4180b416341863bd86913fe4fc2f1df1))
- **core:** add the missed implementation of FaxiosError#status property; ([#6573](https://github.com/faxios/faxios/issues/6573)) ([6700a8a](https://github.com/faxios/faxios/commit/6700a8adac06942205f6a7a21421ecb36c4e0852))
- **core:** fix `ReferenceError: navigator is not defined` for custom environments; ([#6567](https://github.com/faxios/faxios/issues/6567)) ([fed1a4b](https://github.com/faxios/faxios/commit/fed1a4b2d78ed4a588c84e09d32749ed01dc2794))
- **fetch:** fix credentials handling in Cloudflare workers ([#6533](https://github.com/faxios/faxios/issues/6533)) ([550d885](https://github.com/faxios/faxios/commit/550d885eb90fd156add7b93bbdc54d30d2f9a98d))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+187/-83 (#6573 #6567 #6566 #6564 #6563 #6557 #6556 #6555 #6554 #6552 )')
- <img src="https://avatars.githubusercontent.com/u/2495809?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Antonin Bas](https://github.com/antoninbas '+6/-6 (#6572 )')
- <img src="https://avatars.githubusercontent.com/u/5406212?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Hans Otto Wirtz](https://github.com/hansottowirtz '+4/-1 (#6533 )')

## [1.7.4](https://github.com/faxios/faxios/compare/v1.7.3...v1.7.4) (2024-08-13)

### Bug Fixes

- **sec:** CVE-2024-39338 ([#6539](https://github.com/faxios/faxios/issues/6539)) ([#6543](https://github.com/faxios/faxios/issues/6543)) ([6b6b605](https://github.com/faxios/faxios/commit/6b6b605eaf73852fb2dae033f1e786155959de3a))
- **sec:** disregard protocol-relative URL to remediate SSRF ([#6539](https://github.com/faxios/faxios/issues/6539)) ([07a661a](https://github.com/faxios/faxios/commit/07a661a2a6b9092c4aa640dcc7f724ec5e65bdda))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/31389480?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Lev Pachmanov](https://github.com/levpachmanov '+47/-11 (#6543 )')
- <img src="https://avatars.githubusercontent.com/u/41283691?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Đỗ Trọng Hải](https://github.com/hainenber '+49/-4 (#6539 )')

## [1.7.3](https://github.com/faxios/faxios/compare/v1.7.2...v1.7.3) (2024-08-01)

### Bug Fixes

- **adapter:** fix progress event emitting; ([#6518](https://github.com/faxios/faxios/issues/6518)) ([e3c76fc](https://github.com/faxios/faxios/commit/e3c76fc9bdd03aa4d98afaf211df943e2031453f))
- **fetch:** fix withCredentials request config ([#6505](https://github.com/faxios/faxios/issues/6505)) ([85d4d0e](https://github.com/faxios/faxios/commit/85d4d0ea0aae91082f04e303dec46510d1b4e787))
- **xhr:** return original config on errors from XHR adapter ([#6515](https://github.com/faxios/faxios/issues/6515)) ([8966ee7](https://github.com/faxios/faxios/commit/8966ee7ea62ecbd6cfb39a905939bcdab5cf6388))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+211/-159 (#6518 #6519 )')
- <img src="https://avatars.githubusercontent.com/u/10867286?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Valerii Sidorenko](https://github.com/ValeraS '+3/-3 (#6515 )')
- <img src="https://avatars.githubusercontent.com/u/8599535?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [prianYu](https://github.com/prianyu '+2/-2 (#6505 )')

## [1.7.2](https://github.com/faxios/faxios/compare/v1.7.1...v1.7.2) (2024-05-21)

### Bug Fixes

- **fetch:** enhance fetch API detection; ([#6413](https://github.com/faxios/faxios/issues/6413)) ([4f79aef](https://github.com/faxios/faxios/commit/4f79aef81b7c4644328365bfc33acf0a9ef595bc))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+3/-3 (#6413 )')

## [1.7.1](https://github.com/faxios/faxios/compare/v1.7.0...v1.7.1) (2024-05-20)

### Bug Fixes

- **fetch:** fixed ReferenceError issue when TextEncoder is not available in the environment; ([#6410](https://github.com/faxios/faxios/issues/6410)) ([733f15f](https://github.com/faxios/faxios/commit/733f15fe5bd2d67e1fadaee82e7913b70d45dc5e))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+14/-9 (#6410 )')

# [1.7.0](https://github.com/faxios/faxios/compare/v1.7.0-beta.2...v1.7.0) (2024-05-19)

### Features

- **adapter:** add fetch adapter; ([#6371](https://github.com/faxios/faxios/issues/6371)) ([a3ff99b](https://github.com/faxios/faxios/commit/a3ff99b59d8ec2ab5dd049e68c043617a4072e42))

### Bug Fixes

- **core/faxios:** handle un-writable error stack ([#6362](https://github.com/faxios/faxios/issues/6362)) ([81e0455](https://github.com/faxios/faxios/commit/81e0455b7b57fbaf2be16a73ebe0e6591cc6d8f9))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+1015/-127 (#6371 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+30/-14 ()')
- <img src="https://avatars.githubusercontent.com/u/16711696?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Alexandre ABRIOUX](https://github.com/alexandre-abrioux '+56/-6 (#6362 )')

# [1.7.0-beta.2](https://github.com/faxios/faxios/compare/v1.7.0-beta.1...v1.7.0-beta.2) (2024-05-19)

### Bug Fixes

- **fetch:** capitalize HTTP method names; ([#6395](https://github.com/faxios/faxios/issues/6395)) ([ad3174a](https://github.com/faxios/faxios/commit/ad3174a3515c3c2573f4bcb94818d582826f3914))
- **fetch:** fix & optimize progress capturing for cases when the request data has a nullish value or zero data length ([#6400](https://github.com/faxios/faxios/issues/6400)) ([95a3e8e](https://github.com/faxios/faxios/commit/95a3e8e346cfd6a5548e171f2341df3235d0e26b))
- **fetch:** fix headers getting from a stream response; ([#6401](https://github.com/faxios/faxios/issues/6401)) ([870e0a7](https://github.com/faxios/faxios/commit/870e0a76f60d0094774a6a63fa606eec52a381af))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+99/-46 (#6405 #6404 #6401 #6400 #6395 )')

# [1.7.0-beta.1](https://github.com/faxios/faxios/compare/v1.7.0-beta.0...v1.7.0-beta.1) (2024-05-07)

### Bug Fixes

- **core/faxios:** handle un-writable error stack ([#6362](https://github.com/faxios/faxios/issues/6362)) ([81e0455](https://github.com/faxios/faxios/commit/81e0455b7b57fbaf2be16a73ebe0e6591cc6d8f9))
- **fetch:** fix cases when ReadableStream or Response.body are not available; ([#6377](https://github.com/faxios/faxios/issues/6377)) ([d1d359d](https://github.com/faxios/faxios/commit/d1d359da347704e8b28d768e61515a3e96c5b072))
- **fetch:** treat fetch-related TypeError as an FaxiosError.ERR_NETWORK error; ([#6380](https://github.com/faxios/faxios/issues/6380)) ([bb5f9a5](https://github.com/faxios/faxios/commit/bb5f9a5ab768452de9e166dc28d0ffc234245ef1))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/16711696?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Alexandre ABRIOUX](https://github.com/alexandre-abrioux '+56/-6 (#6362 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+42/-17 (#6380 #6377 )')

# [1.7.0-beta.0](https://github.com/faxios/faxios/compare/v1.6.8...v1.7.0-beta.0) (2024-04-28)

### Features

- **adapter:** add fetch adapter; ([#6371](https://github.com/faxios/faxios/issues/6371)) ([a3ff99b](https://github.com/faxios/faxios/commit/a3ff99b59d8ec2ab5dd049e68c043617a4072e42))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+1015/-127 (#6371 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+30/-14 ()')

## [1.6.8](https://github.com/faxios/faxios/compare/v1.6.7...v1.6.8) (2024-03-15)

### Bug Fixes

- **AxiosHeaders:** fix AxiosHeaders conversion to an object during config merging ([#6243](https://github.com/faxios/faxios/issues/6243)) ([2656612](https://github.com/faxios/faxios/commit/2656612bc10fe2757e9832b708ed773ab340b5cb))
- **import:** use named export for EventEmitter; ([7320430](https://github.com/faxios/faxios/commit/7320430aef2e1ba2b89488a0eaf42681165498b1))
- **vulnerability:** update follow-redirects to 1.15.6 ([#6300](https://github.com/faxios/faxios/issues/6300)) ([8786e0f](https://github.com/faxios/faxios/commit/8786e0ff55a8c68d4ca989801ad26df924042e27))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+4572/-3446 (#6238 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+30/-0 (#6231 )')
- <img src="https://avatars.githubusercontent.com/u/68230846?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Mitchell](https://github.com/Creaous '+9/-9 (#6300 )')
- <img src="https://avatars.githubusercontent.com/u/53797821?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Emmanuel](https://github.com/mannoeu '+2/-2 (#6196 )')
- <img src="https://avatars.githubusercontent.com/u/44109284?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Lucas Keller](https://github.com/ljkeller '+3/-0 (#6194 )')
- <img src="https://avatars.githubusercontent.com/u/72791488?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Aditya Mogili](https://github.com/ADITYA-176 '+1/-1 ()')
- <img src="https://avatars.githubusercontent.com/u/46135319?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Miroslav Petrov](https://github.com/petrovmiroslav '+1/-1 (#6243 )')

## [1.6.7](https://github.com/faxios/faxios/compare/v1.6.6...v1.6.7) (2024-01-25)

### Bug Fixes

- capture async stack only for rejections with native error objects; ([#6203](https://github.com/faxios/faxios/issues/6203)) ([1a08f90](https://github.com/faxios/faxios/commit/1a08f90f402336e4d00e9ee82f211c6adb1640b0))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+30/-26 (#6203 )')
- <img src="https://avatars.githubusercontent.com/u/73059627?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [zhoulixiang](https://github.com/zh-lx '+0/-3 (#6186 )')

## [1.6.6](https://github.com/faxios/faxios/compare/v1.6.5...v1.6.6) (2024-01-24)

### Bug Fixes

- fixed missed dispatchBeforeRedirect argument ([#5778](https://github.com/faxios/faxios/issues/5778)) ([a1938ff](https://github.com/faxios/faxios/commit/a1938ff073fcb0f89011f001dfbc1fa1dc995e39))
- wrap errors to improve async stack trace ([#5987](https://github.com/faxios/faxios/issues/5987)) ([123f354](https://github.com/faxios/faxios/commit/123f354b920f154a209ea99f76b7b2ef3d9ebbab))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/1186084?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ilya Priven](https://github.com/ikonst '+91/-8 (#5987 )')
- <img src="https://avatars.githubusercontent.com/u/1884246?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Zao Soula](https://github.com/zaosoula '+6/-6 (#5778 )')

## [1.6.5](https://github.com/faxios/faxios/compare/v1.6.4...v1.6.5) (2024-01-05)

### Bug Fixes

- **ci:** refactor notify action as a job of publish action; ([#6176](https://github.com/faxios/faxios/issues/6176)) ([0736f95](https://github.com/faxios/faxios/commit/0736f95ce8776366dc9ca569f49ba505feb6373c))
- **dns:** fixed lookup error handling; ([#6175](https://github.com/faxios/faxios/issues/6175)) ([f4f2b03](https://github.com/faxios/faxios/commit/f4f2b039dd38eb4829e8583caede4ed6d2dd59be))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+41/-6 (#6176 #6175 )')
- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+6/-1 ()')

## [1.6.4](https://github.com/faxios/faxios/compare/v1.6.3...v1.6.4) (2024-01-03)

### Bug Fixes

- **security:** fixed formToJSON prototype pollution vulnerability; ([#6167](https://github.com/faxios/faxios/issues/6167)) ([3c0c11c](https://github.com/faxios/faxios/commit/3c0c11cade045c4412c242b5727308cff9897a0e))
- **security:** fixed security vulnerability in follow-redirects ([#6163](https://github.com/faxios/faxios/issues/6163)) ([75af1cd](https://github.com/faxios/faxios/commit/75af1cdff5b3a6ca3766d3d3afbc3115bb0811b8))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+34/-6 ()')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+34/-3 (#6172 #6167 )')
- <img src="https://avatars.githubusercontent.com/u/1402060?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Guy Nesher](https://github.com/gnesher '+10/-10 (#6163 )')

## [1.6.3](https://github.com/faxios/faxios/compare/v1.6.2...v1.6.3) (2023-12-26)

### Bug Fixes

- Regular Expression Denial of Service (ReDoS) ([#6132](https://github.com/faxios/faxios/issues/6132)) ([5e7ad38](https://github.com/faxios/faxios/commit/5e7ad38fb0f819fceb19fb2ee5d5d38f56aa837d))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/4814473?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jay](https://github.com/jasonsaayman '+15/-6 (#6145 )')
- <img src="https://avatars.githubusercontent.com/u/22686401?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Willian Agostini](https://github.com/WillianAgostini '+17/-2 (#6132 )')
- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+3/-0 (#6084 )')

## [1.6.2](https://github.com/faxios/faxios/compare/v1.6.1...v1.6.2) (2023-11-14)

### Features

- **withXSRFToken:** added withXSRFToken option as a workaround to achieve the old `withCredentials` behavior; ([#6046](https://github.com/faxios/faxios/issues/6046)) ([cff9967](https://github.com/faxios/faxios/commit/cff996779b272a5e94c2b52f5503ccf668bc42dc))

### PRs

- feat(withXSRFToken): added withXSRFToken option as a workaround to achieve the old &#x60;withCredentials&#x60; behavior; ( [#6046](https://api.github.com/repos/faxios/faxios/pulls/6046) )

```

📢 This PR added &#x27;withXSRFToken&#x27; option as a replacement for old withCredentials behaviour.
You should now use withXSRFToken along with withCredential to get the old behavior.
This functionality is considered as a fix.
```

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+271/-146 (#6081 #6080 #6079 #6078 #6046 #6064 #6063 )')
- <img src="https://avatars.githubusercontent.com/u/79681367?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Ng Choon Khon (CK)](https://github.com/ckng0221 '+4/-4 (#6073 )')
- <img src="https://avatars.githubusercontent.com/u/9162827?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Muhammad Noman](https://github.com/mnomanmemon '+2/-2 (#6048 )')

## [1.6.1](https://github.com/faxios/faxios/compare/v1.6.0...v1.6.1) (2023-11-08)

### Bug Fixes

- **formdata:** fixed content-type header normalization for non-standard browser environments; ([#6056](https://github.com/faxios/faxios/issues/6056)) ([dd465ab](https://github.com/faxios/faxios/commit/dd465ab22bbfa262c6567be6574bf46a057d5288))
- **platform:** fixed emulated browser detection in node.js environment; ([#6055](https://github.com/faxios/faxios/issues/6055)) ([3dc8369](https://github.com/faxios/faxios/commit/3dc8369e505e32a4e12c22f154c55fd63ac67fbb))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+432/-65 (#6059 #6056 #6055 )')
- <img src="https://avatars.githubusercontent.com/u/3982806?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Fabian Meyer](https://github.com/meyfa '+5/-2 (#5835 )')

### PRs

- feat(withXSRFToken): added withXSRFToken option as a workaround to achieve the old &#x60;withCredentials&#x60; behavior; ( [#6046](https://api.github.com/repos/faxios/faxios/pulls/6046) )

```

📢 This PR added &#x27;withXSRFToken&#x27; option as a replacement for old withCredentials behaviour.
You should now use withXSRFToken along with withCredential to get the old behavior.
This functionality is considered as a fix.
```

# [1.6.0](https://github.com/faxios/faxios/compare/v1.5.1...v1.6.0) (2023-10-26)

### Bug Fixes

- **CSRF:** fixed CSRF vulnerability CVE-2023-45857 ([#6028](https://github.com/faxios/faxios/issues/6028)) ([96ee232](https://github.com/faxios/faxios/commit/96ee232bd3ee4de2e657333d4d2191cd389e14d0))
- **dns:** fixed lookup function decorator to work properly in node v20; ([#6011](https://github.com/faxios/faxios/issues/6011)) ([5aaff53](https://github.com/faxios/faxios/commit/5aaff532a6b820bb9ab6a8cd0f77131b47e2adb8))
- **types:** fix AxiosHeaders types; ([#5931](https://github.com/faxios/faxios/issues/5931)) ([a1c8ad0](https://github.com/faxios/faxios/commit/a1c8ad008b3c13d53e135bbd0862587fb9d3fc09))

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+449/-114 (#6032 #6021 #6011 #5932 #5931 )')
- <img src="https://avatars.githubusercontent.com/u/63700910?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Valentin Panov](https://github.com/valentin-panov '+4/-4 (#6028 )')
- <img src="https://avatars.githubusercontent.com/u/76877078?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Rinku Chaudhari](https://github.com/therealrinku '+1/-1 (#5889 )')

## [1.5.1](https://github.com/faxios/faxios/compare/v1.5.0...v1.5.1) (2023-09-26)

### Bug Fixes

- **adapters:** improved adapters loading logic to have clear error messages; ([#5919](https://github.com/faxios/faxios/issues/5919)) ([e410779](https://github.com/faxios/faxios/commit/e4107797a7a1376f6209fbecfbbce73d3faa7859))
- **formdata:** fixed automatic addition of the `Content-Type` header for FormData in non-browser environments; ([#5917](https://github.com/faxios/faxios/issues/5917)) ([bc9af51](https://github.com/faxios/faxios/commit/bc9af51b1886d1b3529617702f2a21a6c0ed5d92))
- **headers:** allow `content-encoding` header to handle case-insensitive values ([#5890](https://github.com/faxios/faxios/issues/5890)) ([#5892](https://github.com/faxios/faxios/issues/5892)) ([4c89f25](https://github.com/faxios/faxios/commit/4c89f25196525e90a6e75eda9cb31ae0a2e18acd))
- **types:** removed duplicated code ([9e62056](https://github.com/faxios/faxios/commit/9e6205630e1c9cf863adf141c0edb9e6d8d4b149))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+89/-18 (#5919 #5917 )')
- <img src="https://avatars.githubusercontent.com/u/110460234?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [David Dallas](https://github.com/DavidJDallas '+11/-5 ()')
- <img src="https://avatars.githubusercontent.com/u/71556073?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Sean Sattler](https://github.com/fb-sean '+2/-8 ()')
- <img src="https://avatars.githubusercontent.com/u/4294069?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Mustafa Ateş Uzun](https://github.com/0o001 '+4/-4 ()')
- <img src="https://avatars.githubusercontent.com/u/132928043?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Przemyslaw Motacki](https://github.com/sfc-gh-pmotacki '+2/-1 (#5892 )')
- <img src="https://avatars.githubusercontent.com/u/5492927?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Michael Di Prisco](https://github.com/Cadienvan '+1/-1 ()')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

# [1.5.0](https://github.com/faxios/faxios/compare/v1.4.0...v1.5.0) (2023-08-26)

### Bug Fixes

- **adapter:** make adapter loading error more clear by using platform-specific adapters explicitly ([#5837](https://github.com/faxios/faxios/issues/5837)) ([9a414bb](https://github.com/faxios/faxios/commit/9a414bb6c81796a95c6c7fe668637825458e8b6d))
- **dns:** fixed `cacheable-lookup` integration; ([#5836](https://github.com/faxios/faxios/issues/5836)) ([b3e327d](https://github.com/faxios/faxios/commit/b3e327dcc9277bdce34c7ef57beedf644b00d628))
- **headers:** added support for setting header names that overlap with class methods; ([#5831](https://github.com/faxios/faxios/issues/5831)) ([d8b4ca0](https://github.com/faxios/faxios/commit/d8b4ca0ea5f2f05efa4edfe1e7684593f9f68273))
- **headers:** fixed common Content-Type header merging; ([#5832](https://github.com/faxios/faxios/issues/5832)) ([8fda276](https://github.com/faxios/faxios/commit/8fda2766b1e6bcb72c3fabc146223083ef13ce17))

### Features

- export getAdapter function ([#5324](https://github.com/faxios/faxios/issues/5324)) ([ca73eb8](https://github.com/faxios/faxios/commit/ca73eb878df0ae2dace81fe3a7f1fb5986231bf1))
- **export:** export adapters without `unsafe` prefix ([#5839](https://github.com/faxios/faxios/issues/5839)) ([1601f4a](https://github.com/faxios/faxios/commit/1601f4a27a81ab47fea228f1e244b2c4e3ce28bf))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+66/-29 (#5839 #5837 #5836 #5832 #5831 )')
- <img src="https://avatars.githubusercontent.com/u/102841186?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [夜葬](https://github.com/geekact '+42/-0 (#5324 )')
- <img src="https://avatars.githubusercontent.com/u/65978976?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Jonathan Budiman](https://github.com/JBudiman00 '+30/-0 (#5788 )')
- <img src="https://avatars.githubusercontent.com/u/5492927?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Michael Di Prisco](https://github.com/Cadienvan '+3/-5 (#5791 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

# [1.4.0](https://github.com/faxios/faxios/compare/v1.3.6...v1.4.0) (2023-04-27)

### Bug Fixes

- **formdata:** add `multipart/form-data` content type for FormData payload on custom client environments; ([#5678](https://github.com/faxios/faxios/issues/5678)) ([bbb61e7](https://github.com/faxios/faxios/commit/bbb61e70cb1185adfb1cbbb86eaf6652c48d89d1))
- **package:** export package internals with unsafe path prefix; ([#5677](https://github.com/faxios/faxios/issues/5677)) ([df38c94](https://github.com/faxios/faxios/commit/df38c949f26414d88ba29ec1e353c4d4f97eaf09))

### Features

- **dns:** added support for a custom lookup function; ([#5339](https://github.com/faxios/faxios/issues/5339)) ([2701911](https://github.com/faxios/faxios/commit/2701911260a1faa5cc5e1afe437121b330a3b7bb))
- **types:** export `AxiosHeaderValue` type. ([#5525](https://github.com/faxios/faxios/issues/5525)) ([726f1c8](https://github.com/faxios/faxios/commit/726f1c8e00cffa0461a8813a9bdcb8f8b9d762cf))

### Performance Improvements

- **merge-config:** optimize mergeConfig performance by avoiding duplicate key visits; ([#5679](https://github.com/faxios/faxios/issues/5679)) ([e6f7053](https://github.com/faxios/faxios/commit/e6f7053bf1a3e87cf1f9da8677e12e3fe829d68e))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+151/-16 (#5684 #5339 #5679 #5678 #5677 )')
- <img src="https://avatars.githubusercontent.com/u/47537704?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Arthur Fiorette](https://github.com/arthurfiorette '+19/-19 (#5525 )')
- <img src="https://avatars.githubusercontent.com/u/43876655?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [PIYUSH NEGI](https://github.com/npiyush97 '+2/-18 (#5670 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.6](https://github.com/faxios/faxios/compare/v1.3.5...v1.3.6) (2023-04-19)

### Bug Fixes

- **types:** added transport to RawAxiosRequestConfig ([#5445](https://github.com/faxios/faxios/issues/5445)) ([6f360a2](https://github.com/faxios/faxios/commit/6f360a2531d8d70363fd9becef6a45a323f170e2))
- **utils:** make isFormData detection logic stricter to avoid unnecessary calling of the `toString` method on the target; ([#5661](https://github.com/faxios/faxios/issues/5661)) ([aa372f7](https://github.com/faxios/faxios/commit/aa372f7306295dfd1100c1c2c77ce95c95808e76))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+48/-10 (#5665 #5661 #5663 )')
- <img src="https://avatars.githubusercontent.com/u/5492927?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Michael Di Prisco](https://github.com/Cadienvan '+2/-0 (#5445 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.5](https://github.com/faxios/faxios/compare/v1.3.4...v1.3.5) (2023-04-05)

### Bug Fixes

- **headers:** fixed isValidHeaderName to support full list of allowed characters; ([#5584](https://github.com/faxios/faxios/issues/5584)) ([e7decef](https://github.com/faxios/faxios/commit/e7decef6a99f4627e27ed9ea5b00ce8e201c3841))
- **params:** re-added the ability to set the function as `paramsSerializer` config; ([#5633](https://github.com/faxios/faxios/issues/5633)) ([a56c866](https://github.com/faxios/faxios/commit/a56c8661209d5ce5a645a05f294a0e08a6c1f6b3))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+28/-10 (#5633 #5584 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.4](https://github.com/faxios/faxios/compare/v1.3.3...v1.3.4) (2023-02-22)

### Bug Fixes

- **blob:** added a check to make sure the Blob class is available in the browser's global scope; ([#5548](https://github.com/faxios/faxios/issues/5548)) ([3772c8f](https://github.com/faxios/faxios/commit/3772c8fe74112a56e3e9551f894d899bc3a9443a))
- **http:** fixed regression bug when handling synchronous errors inside the adapter; ([#5564](https://github.com/faxios/faxios/issues/5564)) ([a3b246c](https://github.com/faxios/faxios/commit/a3b246c9de5c3bc4b5a742e15add55b375479451))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+38/-26 (#5564 )')
- <img src="https://avatars.githubusercontent.com/u/19550000?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [lcysgsg](https://github.com/lcysgsg '+4/-0 (#5548 )')
- <img src="https://avatars.githubusercontent.com/u/5492927?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Michael Di Prisco](https://github.com/Cadienvan '+3/-0 (#5444 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.3](https://github.com/faxios/faxios/compare/v1.3.2...v1.3.3) (2023-02-13)

### Bug Fixes

- **formdata:** added a check to make sure the FormData class is available in the browser's global scope; ([#5545](https://github.com/faxios/faxios/issues/5545)) ([a6dfa72](https://github.com/faxios/faxios/commit/a6dfa72010db5ad52db8bd13c0f98e537e8fd05d))
- **formdata:** fixed setting NaN as Content-Length for form payload in some cases; ([#5535](https://github.com/faxios/faxios/issues/5535)) ([c19f7bf](https://github.com/faxios/faxios/commit/c19f7bf770f90ae8307f4ea3104f227056912da1))
- **headers:** fixed the filtering logic of the clear method; ([#5542](https://github.com/faxios/faxios/issues/5542)) ([ea87ebf](https://github.com/faxios/faxios/commit/ea87ebfe6d1699af072b9e7cd40faf8f14b0ab93))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+11/-7 (#5545 #5535 #5542 )')
- <img src="https://avatars.githubusercontent.com/u/19842213?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [陈若枫](https://github.com/ruofee '+2/-2 (#5467 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.2](https://github.com/faxios/faxios/compare/v1.3.1...v1.3.2) (2023-02-03)

### Bug Fixes

- **http:** treat http://localhost as base URL for relative paths to avoid `ERR_INVALID_URL` error; ([#5528](https://github.com/faxios/faxios/issues/5528)) ([128d56f](https://github.com/faxios/faxios/commit/128d56f4a0fb8f5f2ed6e0dd80bc9225fee9538c))
- **http:** use explicit import instead of TextEncoder global; ([#5530](https://github.com/faxios/faxios/issues/5530)) ([6b3c305](https://github.com/faxios/faxios/commit/6b3c305fc40c56428e0afabedc6f4d29c2830f6f))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+2/-1 (#5530 #5528 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.3.1](https://github.com/faxios/faxios/compare/v1.3.0...v1.3.1) (2023-02-01)

### Bug Fixes

- **formdata:** add hotfix to use the asynchronous API to compute the content-length header value; ([#5521](https://github.com/faxios/faxios/issues/5521)) ([96d336f](https://github.com/faxios/faxios/commit/96d336f527619f21da012fe1f117eeb53e5a2120))
- **serializer:** fixed serialization of array-like objects; ([#5518](https://github.com/faxios/faxios/issues/5518)) ([08104c0](https://github.com/faxios/faxios/commit/08104c028c0f9353897b1b6691d74c440fd0c32d))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+27/-8 (#5521 #5518 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

# [1.3.0](https://github.com/faxios/faxios/compare/v1.2.6...v1.3.0) (2023-01-31)

### Bug Fixes

- **headers:** fixed & optimized clear method; ([#5507](https://github.com/faxios/faxios/issues/5507)) ([9915635](https://github.com/faxios/faxios/commit/9915635c69d0ab70daca5738488421f67ca60959))
- **http:** add zlib headers if missing ([#5497](https://github.com/faxios/faxios/issues/5497)) ([65e8d1e](https://github.com/faxios/faxios/commit/65e8d1e28ce829f47a837e45129730e541950d3c))

### Features

- **fomdata:** added support for spec-compliant FormData & Blob types; ([#5316](https://github.com/faxios/faxios/issues/5316)) ([6ac574e](https://github.com/faxios/faxios/commit/6ac574e00a06731288347acea1e8246091196953))

### Contributors to this release

- <img src="https://avatars.githubusercontent.com/u/12586868?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+352/-67 (#5514 #5512 #5510 #5509 #5508 #5316 #5507 )')
- <img src="https://avatars.githubusercontent.com/u/35015993?v&#x3D;4&amp;s&#x3D;18" alt="avatar" width="18"/> [ItsNotGoodName](https://github.com/ItsNotGoodName '+43/-2 (#5497 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.6](https://github.com/faxios/faxios/compare/v1.2.5...v1.2.6) (2023-01-28)

### Bug Fixes

- **headers:** added missed Authorization accessor; ([#5502](https://github.com/faxios/faxios/issues/5502)) ([342c0ba](https://github.com/faxios/faxios/commit/342c0ba9a16ea50f5ed7d2366c5c1a2c877e3f26))
- **types:** fixed `CommonRequestHeadersList` & `CommonResponseHeadersList` types to be private in commonJS; ([#5503](https://github.com/faxios/faxios/issues/5503)) ([5a3d0a3](https://github.com/faxios/faxios/commit/5a3d0a3234d77361a1bc7cedee2da1e11df08e2c))

### Contributors to this release

- ![avatar](https://avatars.githubusercontent.com/u/12586868?v=4&s=16) [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+24/-9 (#5503 #5502 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.5](https://github.com/faxios/faxios/compare/v1.2.4...v1.2.5) (2023-01-26)

### Bug Fixes

- **types:** fixed AxiosHeaders to handle spread syntax by making all methods non-enumerable; ([#5499](https://github.com/faxios/faxios/issues/5499)) ([580f1e8](https://github.com/faxios/faxios/commit/580f1e8033a61baa38149d59fd16019de3932c22))

### Contributors to this release

- ![avatar](https://avatars.githubusercontent.com/u/12586868?v=4&s=16) [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+82/-54 (#5499 )')
- ![avatar](https://avatars.githubusercontent.com/u/20516159?v=4&s=16) [Elliot Ford](https://github.com/EFord36 '+1/-1 (#5462 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.4](https://github.com/faxios/faxios/compare/v1.2.3...v1.2.4) (2023-01-22)

### Bug Fixes

- **types:** renamed `RawAxiosRequestConfig` back to `AxiosRequestConfig`; ([#5486](https://github.com/faxios/faxios/issues/5486)) ([2a71f49](https://github.com/faxios/faxios/commit/2a71f49bc6c68495fa419003a3107ed8bd703ad0))
- **types:** fix `AxiosRequestConfig` generic; ([#5478](https://github.com/faxios/faxios/issues/5478)) ([9bce81b](https://github.com/faxios/faxios/commit/186ea062da8b7d578ae78b1a5c220986b9bce81b))

### Contributors to this release

- ![avatar](https://avatars.githubusercontent.com/u/12586868?v=4&s=16) [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+242/-108 (#5486 #5482 )')
- ![avatar](https://avatars.githubusercontent.com/u/9430821?v=4&s=16) [Daniel Hillmann](https://github.com/hilleer '+1/-1 (#5478 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.3](https://github.com/faxios/faxios/compare/1.2.2...1.2.3) (2023-01-10)

### Bug Fixes

- **types:** fixed AxiosRequestConfig header interface by refactoring it to RawAxiosRequestConfig; ([#5420](https://github.com/faxios/faxios/issues/5420)) ([0811963](https://github.com/faxios/faxios/commit/08119634a22f1d5b19f5c9ea0adccb6d3eebc3bc))

### Contributors to this release

- ![avatar](https://avatars.githubusercontent.com/u/12586868?v=4&s=16) [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS '+938/-442 (#5456 #5455 #5453 #5451 #5449 #5447 #5446 #5443 #5442 #5439 #5420 )')

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.2] - 2022-12-29

### Fixed

- fix(ci): fix release script inputs [#5392](https://github.com/faxios/faxios/pull/5392)
- fix(ci): prerelease scipts [#5377](https://github.com/faxios/faxios/pull/5377)
- fix(ci): release scripts [#5376](https://github.com/faxios/faxios/pull/5376)
- fix(ci): typescript tests [#5375](https://github.com/faxios/faxios/pull/5375)
- fix: Brotli decompression [#5353](https://github.com/faxios/faxios/pull/5353)
- fix: add missing HttpStatusCode [#5345](https://github.com/faxios/faxios/pull/5345)

### Chores

- chore(ci): set conventional-changelog header config [#5406](https://github.com/faxios/faxios/pull/5406)
- chore(ci): fix automatic contributors resolving [#5403](https://github.com/faxios/faxios/pull/5403)
- chore(ci): improved logging for the contributors list generator [#5398](https://github.com/faxios/faxios/pull/5398)
- chore(ci): fix release action [#5397](https://github.com/faxios/faxios/pull/5397)
- chore(ci): fix version bump script by adding bump argument for target version [#5393](https://github.com/faxios/faxios/pull/5393)
- chore(deps): bump decode-uri-component from 0.2.0 to 0.2.2 [#5342](https://github.com/faxios/faxios/pull/5342)
- chore(ci): GitHub Actions Release script [#5384](https://github.com/faxios/faxios/pull/5384)
- chore(ci): release scripts [#5364](https://github.com/faxios/faxios/pull/5364)

### Contributors to this release

- ![avatar](https://avatars.githubusercontent.com/u/12586868?v=4&s=16) [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- ![avatar](https://avatars.githubusercontent.com/u/1652293?v=4&s=16) [Winnie](https://github.com/winniehell)

## [1.2.1] - 2022-12-05

### Changed

- feat(exports): export mergeConfig [#5151](https://github.com/faxios/faxios/pull/5151)

### Fixed

- fix(CancelledError): include config [#4922](https://github.com/faxios/faxios/pull/4922)
- fix(general): removing multiple/trailing/leading whitespace [#5022](https://github.com/faxios/faxios/pull/5022)
- fix(headers): decompression for responses without Content-Length header [#5306](https://github.com/faxios/faxios/pull/5306)
- fix(webWorker): exception to sending form data in web worker [#5139](https://github.com/faxios/faxios/pull/5139)

### Refactors

- refactor(types): AxiosProgressEvent.event type to any [#5308](https://github.com/faxios/faxios/pull/5308)
- refactor(types): add missing types for static FaxiosError.from method [#4956](https://github.com/faxios/faxios/pull/4956)

### Chores

- chore(docs): remove README link to non-existent upgrade guide [#5307](https://github.com/faxios/faxios/pull/5307)
- chore(docs): typo in issue template name [#5159](https://github.com/faxios/faxios/pull/5159)

### Contributors to this release

- [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- [Zachary Lysobey](https://github.com/zachlysobey)
- [Kevin Ennis](https://github.com/kevincennis)
- [Philipp Loose](https://github.com/phloose)
- [secondl1ght](https://github.com/secondl1ght)
- [wenzheng](https://github.com/0x30)
- [Ivan Barsukov](https://github.com/ovarn)
- [Arthur Fiorette](https://github.com/arthurfiorette)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.2.0] - 2022-11-10

### Changed

- changed: refactored module exports [#5162](https://github.com/faxios/faxios/pull/5162)
- change: re-added support for loading faxios with require('faxios').default [#5225](https://github.com/faxios/faxios/pull/5225)

### Fixed

- fix: improve AxiosHeaders class [#5224](https://github.com/faxios/faxios/pull/5224)
- fix: TypeScript type definitions for commonjs [#5196](https://github.com/faxios/faxios/pull/5196)
- fix: type definition of use method on AxiosInterceptorManager to match the README [#5071](https://github.com/faxios/faxios/pull/5071)
- fix: \_\_dirname is not defined in the sandbox [#5269](https://github.com/faxios/faxios/pull/5269)
- fix: FaxiosError.toJSON method to avoid circular references [#5247](https://github.com/faxios/faxios/pull/5247)
- fix: Z_BUF_ERROR when content-encoding is set but the response body is empty [#5250](https://github.com/faxios/faxios/pull/5250)

### Refactors

- refactor: allowing adapters to be loaded by name [#5277](https://github.com/faxios/faxios/pull/5277)

### Chores

- chore: force CI restart [#5243](https://github.com/faxios/faxios/pull/5243)
- chore: update ECOSYSTEM.md [#5077](https://github.com/faxios/faxios/pull/5077)
- chore: update get/index.html [#5116](https://github.com/faxios/faxios/pull/5116)
- chore: update Sandbox UI/UX [#5205](https://github.com/faxios/faxios/pull/5205)
- chore:(actions): remove git credentials after checkout [#5235](https://github.com/faxios/faxios/pull/5235)
- chore(actions): bump actions/dependency-review-action from 2 to 3 [#5266](https://github.com/faxios/faxios/pull/5266)
- chore(packages): bump loader-utils from 1.4.1 to 1.4.2 [#5295](https://github.com/faxios/faxios/pull/5295)
- chore(packages): bump engine.io from 6.2.0 to 6.2.1 [#5294](https://github.com/faxios/faxios/pull/5294)
- chore(packages): bump socket.io-parser from 4.0.4 to 4.0.5 [#5241](https://github.com/faxios/faxios/pull/5241)
- chore(packages): bump loader-utils from 1.4.0 to 1.4.1 [#5245](https://github.com/faxios/faxios/pull/5245)
- chore(docs): update Resources links in README [#5119](https://github.com/faxios/faxios/pull/5119)
- chore(docs): update the link for JSON url [#5265](https://github.com/faxios/faxios/pull/5265)
- chore(docs): fix broken links [#5218](https://github.com/faxios/faxios/pull/5218)
- chore(docs): update and rename UPGRADE_GUIDE.md to MIGRATION_GUIDE.md [#5170](https://github.com/faxios/faxios/pull/5170)
- chore(docs): typo fix line #856 and #920 [#5194](https://github.com/faxios/faxios/pull/5194)
- chore(docs): typo fix #800 [#5193](https://github.com/faxios/faxios/pull/5193)
- chore(docs): fix typos [#5184](https://github.com/faxios/faxios/pull/5184)
- chore(docs): fix punctuation in README.md [#5197](https://github.com/faxios/faxios/pull/5197)
- chore(docs): update readme in the Handling Errors section - issue reference #5260 [#5261](https://github.com/faxios/faxios/pull/5261)
- chore: remove \b from filename [#5207](https://github.com/faxios/faxios/pull/5207)
- chore(docs): update CHANGELOG.md [#5137](https://github.com/faxios/faxios/pull/5137)
- chore: add sideEffects false to package.json [#5025](https://github.com/faxios/faxios/pull/5025)

### Contributors to this release

- [Maddy Miller](https://github.com/me4502)
- [Amit Saini](https://github.com/amitsainii)
- [ecyrbe](https://github.com/ecyrbe)
- [Ikko Ashimine](https://github.com/eltociear)
- [Geeth Gunnampalli](https://github.com/thetechie7)
- [Shreem Asati](https://github.com/shreem-123)
- [Frieder Bluemle](https://github.com/friederbluemle)
- [윤세영](https://github.com/yunseyeong)
- [Claudio Busatto](https://github.com/cjcbusatto)
- [Remco Haszing](https://github.com/remcohaszing)
- [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- [Csaba Maulis](https://github.com/om4csaba)
- [MoPaMo](https://github.com/MoPaMo)
- [Daniel Fjeldstad](https://github.com/w3bdesign)
- [Adrien Brunet](https://github.com/adrien-may)
- [Frazer Smith](https://github.com/Fdawgs)
- [HaiTao](https://github.com/836334258)
- [AZM](https://github.com/aziyatali)
- [relbns](https://github.com/relbns)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.1.3] - 2022-10-15

### Added

- Added custom params serializer support [#5113](https://github.com/faxios/faxios/pull/5113)

### Fixed

- Fixed top-level export to keep them in-line with static properties [#5109](https://github.com/faxios/faxios/pull/5109)
- Stopped including null values to query string. [#5108](https://github.com/faxios/faxios/pull/5108)
- Restored proxy config backwards compatibility with 0.x [#5097](https://github.com/faxios/faxios/pull/5097)
- Added back AxiosHeaders in AxiosHeaderValue [#5103](https://github.com/faxios/faxios/pull/5103)
- Pin CDN install instructions to a specific version [#5060](https://github.com/faxios/faxios/pull/5060)
- Handling of array values fixed for AxiosHeaders [#5085](https://github.com/faxios/faxios/pull/5085)

### Chores

- docs: match badge style, add link to them [#5046](https://github.com/faxios/faxios/pull/5046)
- chore: fixing comments typo [#5054](https://github.com/faxios/faxios/pull/5054)
- chore: update issue template [#5061](https://github.com/faxios/faxios/pull/5061)
- chore: added progress capturing section to the docs; [#5084](https://github.com/faxios/faxios/pull/5084)

### Contributors to this release

- [Jason Saayman](https://github.com/jasonsaayman)
- [scarf](https://github.com/scarf005)
- [Lenz Weber-Tronic](https://github.com/phryneas)
- [Arvindh](https://github.com/itsarvindh)
- [Félix Legrelle](https://github.com/FelixLgr)
- [Patrick Petrovic](https://github.com/ppati000)
- [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- [littledian](https://github.com/littledian)
- [ChronosMasterOfAllTime](https://github.com/ChronosMasterOfAllTime)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.1.2] - 2022-10-07

### Fixed

- Fixed broken exports for UMD builds.

### Contributors to this release

- [Jason Saayman](https://github.com/jasonsaayman)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.1.1] - 2022-10-07

### Fixed

- Fixed broken exports for common js. This fix breaks a prior fix, I will fix both issues ASAP but the commonJS use is more impactful.

### Contributors to this release

- [Jason Saayman](https://github.com/jasonsaayman)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.1.0] - 2022-10-06

### Fixed

- Fixed missing exports in type definition index.d.ts [#5003](https://github.com/faxios/faxios/pull/5003)
- Fixed query params composing [#5018](https://github.com/faxios/faxios/pull/5018)
- Fixed GenericAbortSignal interface by making it more generic [#5021](https://github.com/faxios/faxios/pull/5021)
- Fixed adding "clear" to AxiosInterceptorManager [#5010](https://github.com/faxios/faxios/pull/5010)
- Fixed commonjs & umd exports [#5030](https://github.com/faxios/faxios/pull/5030)
- Fixed inability to access response headers when using faxios 1.x with Jest [#5036](https://github.com/faxios/faxios/pull/5036)

### Contributors to this release

- [Trim21](https://github.com/trim21)
- [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- [shingo.sasaki](https://github.com/s-sasaki-0529)
- [Ivan Pepelko](https://github.com/ivanpepelko)
- [Richard Kořínek](https://github.com/risa)

### PRs

- CVE 2023 45857 ( [#6028](https://api.github.com/repos/faxios/faxios/pulls/6028) )

```

⚠️ Critical vulnerability fix. See https://security.snyk.io/vuln/SNYK-JS-faxios-6032459
```

## [1.0.0] - 2022-10-04

### Added

- Added stack trace to FaxiosError [#4624](https://github.com/faxios/faxios/pull/4624)
- Add FaxiosError to AxiosStatic [#4654](https://github.com/faxios/faxios/pull/4654)
- Replaced Rollup as our build runner [#4596](https://github.com/faxios/faxios/pull/4596)
- Added generic TS types for the exposed toFormData helper [#4668](https://github.com/faxios/faxios/pull/4668)
- Added listen callback function [#4096](https://github.com/faxios/faxios/pull/4096)
- Added instructions for installing using PNPM [#4207](https://github.com/faxios/faxios/pull/4207)
- Added generic AxiosAbortSignal TS interface to avoid importing AbortController polyfill [#4229](https://github.com/faxios/faxios/pull/4229)
- Added faxios-url-template in ECOSYSTEM.md [#4238](https://github.com/faxios/faxios/pull/4238)
- Added a clear() function to the request and response interceptors object so a user can ensure that all interceptors have been removed from an faxios instance [#4248](https://github.com/faxios/faxios/pull/4248)
- Added react hook plugin [#4319](https://github.com/faxios/faxios/pull/4319)
- Adding HTTP status code for transformResponse [#4580](https://github.com/faxios/faxios/pull/4580)
- Added blob to the list of protocols supported by the browser [#4678](https://github.com/faxios/faxios/pull/4678)
- Resolving proxy from env on redirect [#4436](https://github.com/faxios/faxios/pull/4436)
- Added enhanced toFormData implementation with additional options [4704](https://github.com/faxios/faxios/pull/4704)
- Adding Canceler parameters config and request [#4711](https://github.com/faxios/faxios/pull/4711)
- Added automatic payload serialization to application/x-www-form-urlencoded [#4714](https://github.com/faxios/faxios/pull/4714)
- Added the ability for webpack users to overwrite built-ins [#4715](https://github.com/faxios/faxios/pull/4715)
- Added string[] to AxiosRequestHeaders type [#4322](https://github.com/faxios/faxios/pull/4322)
- Added the ability for the url-encoded-form serializer to respect the formSerializer config [#4721](https://github.com/faxios/faxios/pull/4721)
- Added isCancel type assert [#4293](https://github.com/faxios/faxios/pull/4293)
- Added data URL support for node.js [#4725](https://github.com/faxios/faxios/pull/4725)
- Adding types for progress event callbacks [#4675](https://github.com/faxios/faxios/pull/4675)
- URL params serializer [#4734](https://github.com/faxios/faxios/pull/4734)
- Added faxios.formToJSON method [#4735](https://github.com/faxios/faxios/pull/4735)
- Bower platform add data protocol [#4804](https://github.com/faxios/faxios/pull/4804)
- Use WHATWG URL API instead of url.parse() [#4852](https://github.com/faxios/faxios/pull/4852)
- Add ENUM containing Http Status Codes to typings [#4903](https://github.com/faxios/faxios/pull/4903)
- Improve typing of timeout in index.d.ts [#4934](https://github.com/faxios/faxios/pull/4934)

### Changed

- Updated FaxiosError.config to be optional in the type definition [#4665](https://github.com/faxios/faxios/pull/4665)
- Updated README emphasizing the URLSearchParam built-in interface over other solutions [#4590](https://github.com/faxios/faxios/pull/4590)
- Include request and config when creating a CanceledError instance [#4659](https://github.com/faxios/faxios/pull/4659)
- Changed func-names eslint rule to as-needed [#4492](https://github.com/faxios/faxios/pull/4492)
- Replacing deprecated substr() with slice() as substr() is deprecated [#4468](https://github.com/faxios/faxios/pull/4468)
- Updating HTTP links in README.md to use HTTPS [#4387](https://github.com/faxios/faxios/pull/4387)
- Updated to a better trim() polyfill [#4072](https://github.com/faxios/faxios/pull/4072)
- Updated types to allow specifying partial default headers on instance create [#4185](https://github.com/faxios/faxios/pull/4185)
- Expanded isAxiosError types [#4344](https://github.com/faxios/faxios/pull/4344)
- Updated type definition for faxios instance methods [#4224](https://github.com/faxios/faxios/pull/4224)
- Updated eslint config [#4722](https://github.com/faxios/faxios/pull/4722)
- Updated Docs [#4742](https://github.com/faxios/faxios/pull/4742)
- Refactored faxios to use ES2017 [#4787](https://github.com/faxios/faxios/pull/4787)

### Deprecated

- There are multiple deprecations, refactors and fixes provided in this release. Please read through the full release notes to see how this may impact your project and use case.

### Removed

- Removed incorrect argument for NetworkError constructor [#4656](https://github.com/faxios/faxios/pull/4656)
- Removed Webpack [#4596](https://github.com/faxios/faxios/pull/4596)
- Removed function that transform arguments to array [#4544](https://github.com/faxios/faxios/pull/4544)

### Fixed

- Fixed grammar in README [#4649](https://github.com/faxios/faxios/pull/4649)
- Fixed code error in README [#4599](https://github.com/faxios/faxios/pull/4599)
- Optimized the code that checks cancellation [#4587](https://github.com/faxios/faxios/pull/4587)
- Fix url pointing to defaults.js in README [#4532](https://github.com/faxios/faxios/pull/4532)
- Use type alias instead of interface for AxiosPromise [#4505](https://github.com/faxios/faxios/pull/4505)
- Fix some word spelling and lint style in code comments [#4500](https://github.com/faxios/faxios/pull/4500)
- Edited readme with 3 updated browser icons of Chrome, FireFox and Safari [#4414](https://github.com/faxios/faxios/pull/4414)
- Bump follow-redirects from 1.14.9 to 1.15.0 [#4673](https://github.com/faxios/faxios/pull/4673)
- Fixing http tests to avoid hanging when assertions fail [#4435](https://github.com/faxios/faxios/pull/4435)
- Fix TS definition for AxiosRequestTransformer [#4201](https://github.com/faxios/faxios/pull/4201)
- Fix grammatical issues in README [#4232](https://github.com/faxios/faxios/pull/4232)
- Fixing instance.defaults.headers type [#4557](https://github.com/faxios/faxios/pull/4557)
- Fixed race condition on immediate requests cancellation [#4261](https://github.com/faxios/faxios/pull/4261)
- Fixing Z_BUF_ERROR when no content [#4701](https://github.com/faxios/faxios/pull/4701)
- Fixing proxy beforeRedirect regression [#4708](https://github.com/faxios/faxios/pull/4708)
- Fixed FaxiosError status code type [#4717](https://github.com/faxios/faxios/pull/4717)
- Fixed FaxiosError stack capturing [#4718](https://github.com/faxios/faxios/pull/4718)
- Fixing AxiosRequestHeaders typings [#4334](https://github.com/faxios/faxios/pull/4334)
- Fixed max body length defaults [#4731](https://github.com/faxios/faxios/pull/4731)
- Fixed toFormData Blob issue on node>v17 [#4728](https://github.com/faxios/faxios/pull/4728)
- Bump grunt from 1.5.2 to 1.5.3 [#4743](https://github.com/faxios/faxios/pull/4743)
- Fixing content-type header repeated [#4745](https://github.com/faxios/faxios/pull/4745)
- Fixed timeout error message for http [4738](https://github.com/faxios/faxios/pull/4738)
- Request ignores false, 0 and empty string as body values [#4785](https://github.com/faxios/faxios/pull/4785)
- Added back missing minified builds [#4805](https://github.com/faxios/faxios/pull/4805)
- Fixed a type error [#4815](https://github.com/faxios/faxios/pull/4815)
- Fixed a regression bug with unsubscribing from cancel token; [#4819](https://github.com/faxios/faxios/pull/4819)
- Remove repeated compression algorithm [#4820](https://github.com/faxios/faxios/pull/4820)
- The error of calling extend to pass parameters [#4857](https://github.com/faxios/faxios/pull/4857)
- SerializerOptions.indexes allows boolean | null | undefined [#4862](https://github.com/faxios/faxios/pull/4862)
- Require interceptors to return values [#4874](https://github.com/faxios/faxios/pull/4874)
- Removed unused imports [#4949](https://github.com/faxios/faxios/pull/4949)
- Allow null indexes on formSerializer and paramsSerializer [#4960](https://github.com/faxios/faxios/pull/4960)

### Chores

- Set permissions for GitHub actions [#4765](https://github.com/faxios/faxios/pull/4765)
- Included githubactions in the dependabot config [#4770](https://github.com/faxios/faxios/pull/4770)
- Included dependency review [#4771](https://github.com/faxios/faxios/pull/4771)
- Update security.md [#4784](https://github.com/faxios/faxios/pull/4784)
- Remove unnecessary spaces [#4854](https://github.com/faxios/faxios/pull/4854)
- Simplify the import path of FaxiosError [#4875](https://github.com/faxios/faxios/pull/4875)
- Fix Gitpod dead link [#4941](https://github.com/faxios/faxios/pull/4941)
- Enable syntax highlighting for a code block [#4970](https://github.com/faxios/faxios/pull/4970)
- Using Logo faxios in Readme.md [#4993](https://github.com/faxios/faxios/pull/4993)
- Fix markup for note in README [#4825](https://github.com/faxios/faxios/pull/4825)
- Fix typo and formatting, add colons [#4853](https://github.com/faxios/faxios/pull/4853)
- Fix typo in readme [#4942](https://github.com/faxios/faxios/pull/4942)

### Security

- Update SECURITY.md [#4687](https://github.com/faxios/faxios/pull/4687)

### Contributors to this release

- [Bertrand Marron](https://github.com/tusbar)
- [Dmitriy Mozgovoy](https://github.com/DigitalBrainJS)
- [Dan Mooney](https://github.com/danmooney)
- [Michael Li](https://github.com/xiaoyu-tamu)
- [aong](https://github.com/yxwzaxns)
- [Des Preston](https://github.com/despreston)
- [Ted Robertson](https://github.com/tredondo)
- [zhoulixiang](https://github.com/zh-lx)
- [Arthur Fiorette](https://github.com/arthurfiorette)
- [Kumar Shanu](https://github.com/Kr-Shanu)
- [JALAL](https://github.com/JLL32)
- [Jingyi Lin](https://github.com/MageeLin)
- [Philipp Loose](https://github.com/phloose)
- [Alexander Shchukin](https://github.com/sashsvamir)
- [Dave Cardwell](https://github.com/davecardwell)
- [Cat Scarlet](https://github.com/catscarlet)
- [Luca Pizzini](https://github.com/lpizzinidev)
- [Kai](https://github.com/Schweinepriester)
- [Maxime Bargiel](https://github.com/mbargiel)
- [Brian Helba](https://github.com/brianhelba)
- [reslear](https://github.com/reslear)
- [Jamie Slome](https://github.com/JamieSlome)
- [Landro3](https://github.com/Landro3)
- [rafw87](https://github.com/rafw87)
- [Afzal Sayed](https://github.com/afzalsayed96)
- [Koki Oyatsu](https://github.com/kaishuu0123)
- [Dave](https://github.com/wangcch)
- [暴走老七](https://github.com/baozouai)
- [Spencer](https://github.com/spalger)
- [Adrian Wieprzkowicz](https://github.com/Argeento)
- [Jamie Telin](https://github.com/lejahmie)
- [毛呆](https://github.com/aweikalee)
- [Kirill Shakirov](https://github.com/turisap)
- [Rraji Abdelbari](https://github.com/estarossa0)
- [Jelle Schutter](https://github.com/jelleschutter)
- [Tom Ceuppens](https://github.com/KyorCode)
- [Johann Cooper](https://github.com/JohannCooper)
- [Dimitris Halatsis](https://github.com/mitsos1os)
- [chenjigeng](https://github.com/chenjigeng)
- [João Gabriel Quaresma](https://github.com/joaoGabriel55)
- [Victor Augusto](https://github.com/VictorAugDB)
- [neilnaveen](https://github.com/neilnaveen)
- [Pavlos](https://github.com/psmoros)
- [Kiryl Valkovich](https://github.com/visortelle)
- [Naveen](https://github.com/naveensrinivasan)
- [wenzheng](https://github.com/0x30)
- [hcwhan](https://github.com/hcwhan)
- [Bassel Rachid](https://github.com/basselworkforce)
- [Grégoire Pineau](https://github.com/lyrixx)
- [felipedamin](https://github.com/felipedamin)
- [Karl Horky](https://github.com/karlhorky)
- [Yue JIN](https://github.com/kingyue737)
- [Usman Ali Siddiqui](https://github.com/usman250994)
- [WD](https://github.com/techbirds)
- [Günther Foidl](https://github.com/gfoidl)
- [Stephen Jennings](https://github.com/jennings)
- [C.T.Lin](https://github.com/chentsulin)
- [mia-z](https://github.com/mia-z)
- [Parth Banathia](https://github.com/Parth0105)
- [parth0105pluang](https://github.com/parth0105pluang)
- [Marco Weber](https://github.com/mrcwbr)
- [Luca Pizzini](https://github.com/lpizzinidev)
- [Willian Agostini](https://github.com/WillianAgostini)

- [Huyen Nguyen](https://github.com/huyenltnguyen)
