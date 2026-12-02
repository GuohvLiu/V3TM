const APP_PREFIX = "/demo-app/";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404 || !url.pathname.startsWith(APP_PREFIX)) {
      return response;
    }

    const acceptsHtml = (request.headers.get("Accept") || "").includes("text/html");
    if (!acceptsHtml) {
      return response;
    }

    const fallbackUrl = new URL(`${APP_PREFIX}index.html`, url);
    return env.ASSETS.fetch(new Request(fallbackUrl, request));
  }
};
