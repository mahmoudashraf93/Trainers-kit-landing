// Only redirect production aliases. Keep preview deployments accessible for QA.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.trainerskitapp.com" || url.hostname === "trainerskit.pages.dev") {
      url.protocol = "https:";
      url.hostname = "trainerskitapp.com";
      url.port = "";
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
