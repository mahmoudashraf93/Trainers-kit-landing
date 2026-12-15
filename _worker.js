// Only redirect production aliases. Keep preview deployments accessible for QA.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    // Count only fixed, non-identifying event paths in aggregate edge analytics.
    if (request.method === 'POST' && /^\/api\/visit\/(store|file)\/(seo-[a-z0-9-]{1,36}|lanlanding)\/(direct|internal|google|chatgpt|otherai|reddit|other)$/.test(url.pathname)) {
      if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    }
    if (url.hostname === "www.trainerskitapp.com" || url.hostname === "trainerskit.pages.dev") {
      url.protocol = "https:";
      url.hostname = "trainerskitapp.com";
      url.port = "";
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
