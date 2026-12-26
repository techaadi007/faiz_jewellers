// Local preview server. Only storefront assets are exposed.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = new Set(['main.html','premium.css','store-data.js','storefront.js','jewelry-placeholder.svg']);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const port = Number(process.env.PORT || 3000);
http.createServer((req,res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'') || 'main.html'; }
  catch { res.writeHead(400).end(); return; }
  if (!['GET','HEAD'].includes(req.method) || !files.has(name)) { res.writeHead(404).end(); return; }
  fs.readFile(path.join(__dirname,name),(error,body) => {
    if (error) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':types[path.extname(name)],'X-Content-Type-Options':'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}).listen(port,'127.0.0.1',()=>console.log(`Storefront running at http://127.0.0.1:${port}`));
