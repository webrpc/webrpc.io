// functions/_middleware.js, for a site on Cloudflare Pages. Letter server snippet v2: install
// once. Counts AI agents and crawlers that never run JavaScript, what each was sent, and visits from
// AI answers; what it forwards is decided by Letter and updates on its own. Passes every response
// through unchanged, and never sends cookies or credentials.
const LETTER_KEY = "lv_pub_rn62ic47t28wlhwrugysptzi";
const LETTER_ENDPOINT = "https://lettervisit.com/api/v1/agent-visit";
const LETTER_RULES_URL = "https://app.letterstory.com/api/visitors/snippet-rules?kind=cloudflare&k=lv_pub_rn62ic47t28wlhwrugysptzi";
const LETTER_DROP = new Set(["cookie","set-cookie","authorization","proxy-authorization","x-api-key","x-auth-token","x-csrf-token","x-vercel-oidc-token","cf-access-jwt-assertion"]);
const LETTER_RESPONSE = ["content-type","content-length","cf-cache-status","x-vercel-cache","age","x-robots-tag"];
// Which requests to forward comes from Letter and refreshes on its own; these are the defaults
// until the first refresh, and if it ever fails.
let letterRules = letterCompile({"v":2,"ttl":600,"all":true,"ua":"bot|crawl|spider|agent|fetch|chatgpt|claude|perplexity|anthropic|openai|gemini|google|mistral|cohere|externalhit|-user\\b|letter-visitors-sitecheck|^curl/|^wget/|python-requests|python-urllib|python-httpx|aiohttp|^node\\b|undici|axios/|got \\(|^go-http-client|okhttp|^java/|libwww-perl|^ruby\\b|guzzlehttp|^php\\b|scrapy|^httpie","path":"(^|/)(llms(-full)?\\.txt|agents\\.md)$|\\.mdx?$","referer":"chatgpt|openai|claude|perplexity|gemini|copilot","query":"utm_source=(chatgpt|openai|claude|perplexity|gemini|copilot)","headers":["signature-agent","signature","x-letter-test"],"skip":"\\.(png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|map|woff2?|ttf|otf|eot|mp4|webm|mp3)$|^/_next/"});
let letterFetchedAt = 0;

function letterCompile(r) {
	const re = (s) => new RegExp(s, "i");
	return { ...r, re: { ua: re(r.ua), path: re(r.path), referer: re(r.referer), query: re(r.query), skip: re(r.skip) } };
}

function letterRefresh() {
	if (Date.now() - letterFetchedAt < letterRules.ttl * 1000) return null;
	letterFetchedAt = Date.now();
	return fetch(LETTER_RULES_URL)
		.then((r) => r.json())
		.then((r) => {
			if (r && r.v === 2) letterRules = letterCompile(r);
		})
		.catch(() => {});
}

function letterWanted(pathname, search, get, has) {
	const r = letterRules;
	if (r.re.skip.test(pathname)) return false;
	return (
		r.all ||
		r.re.ua.test(get("user-agent") || "") ||
		r.headers.some((n) => has(n)) ||
		r.re.path.test(pathname) ||
		r.re.referer.test(get("referer") || "") ||
		r.re.query.test(search)
	);
}

function letterQuery(params) {
	const out = {};
	for (const [name, value] of params) if (/^(utm_[a-z]+|ref)$/i.test(name)) out[name] = value;
	return out;
}

export async function onRequest(ctx) {
	const request = ctx.request;
	const refreshing = letterRefresh();
	if (refreshing) ctx.waitUntil(refreshing);
	const response = await ctx.next();
	const url = new URL(request.url);
	const h = request.headers;
	if (letterWanted(url.pathname, url.search, (n) => h.get(n), (n) => h.has(n))) {
		const headers = {};
		h.forEach((value, name) => {
			if (!LETTER_DROP.has(name)) headers[name] = value;
		});
		const sent = {};
		for (const name of LETTER_RESPONSE) if (response.headers.has(name)) sent[name] = response.headers.get(name);
		ctx.waitUntil(
			fetch(LETTER_ENDPOINT, {
				method: "POST",
				body: JSON.stringify({
					k: LETTER_KEY,
					v: 2,
					kind: "cloudflare",
					scope: letterRules.all ? "all" : "agents",
					method: request.method,
					url: url.origin + url.pathname,
					query: letterQuery(url.searchParams),
					ip: h.get("cf-connecting-ip"),
					headers,
					response: { status: response.status, headers: sent },
				}),
			}).catch(() => {}),
		);
	}
	return response;
}
