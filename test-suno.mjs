// Try different Suno API endpoints
const API_KEY = 'op_mncxp7ngCrv4HdwwNTJjJPoHdrdLks4';

async function tryApi(url, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    };
    if (body) options.body = JSON.stringify(body);
    
    const res = await fetch(url, options);
    console.log(`${url}: ${res.status}`);
    const text = await res.text();
    console.log(text.substring(0, 200));
    return res.status;
  } catch (e) {
    console.log(`${url}: ERROR - ${e.message}`);
    return 0;
  }
}

console.log('Testing Suno API endpoints...\n');
await tryApi('https://api.suno.ai/api');
await tryApi('https://studio-api.suno.ai/api/generate/custom');
await tryApi('https://suno-api.vercel.app/api/generate');
