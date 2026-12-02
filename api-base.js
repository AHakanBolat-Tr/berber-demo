// GitHub Pages sürümü: arka uç https://berber-demo.pages.dev adresindedir.
(() => {
  const API = "https://berber-demo.pages.dev";
  const orig = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    if (typeof input === "string" && input.startsWith("/api/")) {
      const res = await orig(API + input, init);
      if (input === "/api/config") {
        const text = (await res.text()).replaceAll('"/api/photo/', '"' + API + '/api/photo/');
        return new Response(text, { status: res.status, headers: res.headers });
      }
      return res;
    }
    return orig(input, init);
  };
})();
