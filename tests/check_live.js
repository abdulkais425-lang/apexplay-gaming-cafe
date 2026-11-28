import https from 'https';

https.get('https://apexplay-gaming-cafe.onrender.com/', (res) => {
  console.log('HTTP Status:', res.statusCode);
  console.log('Last-Modified:', res.headers['last-modified']);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const titleMatch = data.match(/<title>(.*?)<\/title>/);
    console.log('Title:', titleMatch ? titleMatch[1] : 'none');
    const scriptMatch = data.match(/src=["']\.\/assets\/(index-[^"']+\.js)["']/);
    console.log('Script:', scriptMatch ? scriptMatch[1] : 'none');
  });
}).on('error', err => {
  console.error('Fetch error:', err.message);
});
