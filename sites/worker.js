/* Serves the Sprite Hollow web build.
   Static files come straight from the asset binding; a navigation that misses
   falls back to index.html so a deep link wakes the app instead of 404ing. */
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;
    if (request.method !== 'GET' && request.method !== 'HEAD') return response;
    const wantsHtml = (request.headers.get('accept') || '').includes('text/html');
    if (!wantsHtml) return response;
    const index = new URL('/index.html', new URL(request.url));
    return env.ASSETS.fetch(new Request(index, request));
  },
};
