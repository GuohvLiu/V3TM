const DOCS_PREFIX = "/docs/";
const LEGACY_DEMO_PREFIX = "/demo-app";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === LEGACY_DEMO_PREFIX || url.pathname.startsWith(`${LEGACY_DEMO_PREFIX}/`)) {
      const legacyPath = url.pathname.replace(/^\/demo-app\/?/, "/");
      return Response.redirect(new URL(`${legacyPath}${url.search}`, url), 301);
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || url.pathname.startsWith(DOCS_PREFIX)) {
      return response;
    }

    const acceptsHtml = (request.headers.get("Accept") || "").includes("text/html");
    if (!acceptsHtml) {
      return response;
    }

    return env.ASSETS.fetch(new Request(new URL("/index.html", url), request));
  }
};
