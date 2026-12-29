// OAuth proxy for Decap CMS (GitHub OAuth App)
// Routes (called directly at /.netlify/functions/cms-oauth):
//   GET  /.netlify/functions/cms-oauth/auth         -> start GitHub OAuth
//   GET  /.netlify/functions/cms-oauth/auth/done    -> exchange code, postMessage token back to Decap CMS
//   POST /.netlify/functions/cms-oauth/auth/refresh -> not needed for classic GitHub OAuth App tokens
const crypto = require('crypto');

const SITE_ORIGIN = 'https://xiangyepiju-website.netlify.app';
const CALLBACK_URL = `${SITE_ORIGIN}/.netlify/functions/cms-oauth/auth/done`;
const COOKIE_NAME = 'cms_oauth_state';

function getCookie(headers, name) {
  const raw = (headers && (headers.cookie || headers.Cookie)) || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function htmlResponse(body, extraHeaders = {}) {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
    body,
  };
}

function errorPage(title, message) {
  return htmlResponse(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:system-ui,sans-serif;max-width:560px;margin:80px auto;padding:0 24px;color:#2b1a12;line-height:1.6}
h1{font-size:1.4rem}p{color:#66544a}code{background:#f5eee8;padding:2px 6px;border-radius:4px}</style></head>
<body><h1>${title}</h1><p>${message}</p><p>请关闭此窗口后重试。</p></body></html>`);
}

function jsonResponse(statusCode, data) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    body: JSON.stringify(data),
  };
}

exports.handler = async (event) => {
  const rawUrl = event.rawUrl || `https://localhost${event.path || '/'}`;
  const url = new URL(rawUrl, 'https://localhost');
  const path = url.pathname;
  const method = (event.httpMethod || 'GET').toUpperCase();

  // Token refresh (classic GitHub OAuth App tokens do not expire)
  if (path.endsWith('/auth/refresh')) {
    return jsonResponse(400, {
      error: 'refresh_unsupported',
      error_description: 'GitHub OAuth tokens for this app do not expire. Please sign in again.',
    });
  }

  // OAuth callback from GitHub
  if (path.endsWith('/auth/done')) {
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const expected = getCookie(event.headers, COOKIE_NAME);
    const clearCookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure`;

    if (!code || !state || !expected || state !== expected) {
      return htmlResponse(errorPage('登录校验失败', 'OAuth state 不匹配，请返回后台重新点击登录。').body, {
        'Set-Cookie': clearCookie,
      });
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return htmlResponse(errorPage('后台未配置凭据', 'Netlify 环境变量缺少 GITHUB_CLIENT_ID 或 GITHUB_CLIENT_SECRET。').body, {
        'Set-Cookie': clearCookie,
      });
    }

    try {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: CALLBACK_URL,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        return htmlResponse(
          errorPage('获取 GitHub 授权失败', `GitHub 返回：${tokenData.error_description || tokenData.error || '无 access_token'}`).body,
          { 'Set-Cookie': clearCookie }
        );
      }

      // Decap CMS Netlify OAuth handshake:
      // 1) popup sends "authorizing:github" to opener
      // 2) opener replies "authorizing:github"
      // 3) popup sends "authorization:github:success:{json}"
      const payload = `authorization:github:success:${JSON.stringify({ token: tokenData.access_token })}`;
      const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Authorizing...</title></head>
<body style="font-family:system-ui,sans-serif;padding:40px;color:#2b1a12"><p>Authorizing Xiangye Leather CMS, please wait...</p>
<script>
(function(){
  var origin = ${JSON.stringify(SITE_ORIGIN)};
  var payload = ${JSON.stringify(payload)};
  var handshake = function(e){
    if (e.source !== window.opener || e.data !== 'authorizing:github') return;
    window.removeEventListener('message', handshake);
    if (window.opener) {
      window.opener.postMessage(payload, origin);
      window.close();
    }
  };
  window.addEventListener('message', handshake);
  if (window.opener) window.opener.postMessage('authorizing:github', origin);
  setTimeout(function(){ window.removeEventListener('message', handshake); }, 30000);
})();
</script></body></html>`;
      return htmlResponse(page, { 'Set-Cookie': clearCookie });
    } catch (err) {
      return htmlResponse(errorPage('授权服务异常', String(err && err.message ? err.message : err)).body, {
        'Set-Cookie': clearCookie,
      });
    }
  }

  // Start GitHub OAuth
  if (path.endsWith('/auth')) {
    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      return errorPage('后台未配置凭据', 'Netlify 环境变量缺少 GITHUB_CLIENT_ID。');
    }
    const state = crypto.randomBytes(16).toString('hex');
    const scope = url.searchParams.get('scope') || 'repo';
    const authorize = new URL('https://github.com/login/oauth/authorize');
    authorize.searchParams.set('client_id', clientId);
    authorize.searchParams.set('redirect_uri', CALLBACK_URL);
    authorize.searchParams.set('scope', scope);
    authorize.searchParams.set('state', state);
    return {
      statusCode: 302,
      headers: {
        Location: authorize.toString(),
        'Set-Cookie': `${COOKIE_NAME}=${state}; Path=/; Max-Age=600; HttpOnly; SameSite=None; Secure`,
        'Cache-Control': 'no-store',
      },
      body: '',
    };
  }

  return jsonResponse(404, { error: 'not_found', path });
};
