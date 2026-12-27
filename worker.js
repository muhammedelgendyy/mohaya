export default {
  async fetch(request) {
    const headers = { 'Access-Control-Allow-Origin': '*' };
    const ok = u => u.protocol === 'https:' && /^((www|m|web)\.)?facebook\.com$|^fb\.watch$/.test(u.hostname);
    try {
      let url = new URL(new URL(request.url).searchParams.get('url'));
      for (let i = 0; i < 5 && ok(url); i++) {
        const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0' } });
        const next = res.headers.get('Location');
        if (!next) break;
        let to = new URL(next, url);
        if (to.pathname.startsWith('/login') && to.searchParams.get('next')) to = new URL(to.searchParams.get('next'));
        url = to;
      }
      if (!ok(url)) throw new Error('not Facebook');
      url.search = url.pathname.startsWith('/watch') ? '?v=' + url.searchParams.get('v') : '';
      return Response.json({ url: url.href }, { headers });
    } catch {
      return Response.json({ error: 'Could not resolve' }, { status: 400, headers });
    }
  }
};
