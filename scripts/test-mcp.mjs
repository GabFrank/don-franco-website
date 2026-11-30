// Prueba del servidor MCP con SQLite en memoria (Node 22+):
//   npx esbuild functions/mcp.ts --bundle --platform=node --format=esm --outfile=/tmp/mcp-test/mcp.mjs && node scripts/test-mcp.mjs
import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import { onRequestPost } from '/tmp/mcp-test/mcp.mjs';
const db = new DatabaseSync(':memory:');
db.exec(fs.readFileSync('./ops/d1/schema.sql','utf8'));
db.exec(fs.readFileSync('./ops/d1/seed.sql','utf8'));
const D1 = { prepare(sql){ let b=[]; const st={ bind(...a){b=a;return st;}, async first(){return db.prepare(sql).get(...b)??null;}, async all(){return {results:db.prepare(sql).all(...b)};}, async run(){const r=db.prepare(sql).run(...b);return {success:true,meta:{changes:Number(r.changes)}};} }; return st; } };
const env = { DB: D1, ADMIN_API_TOKEN: 'tok-prueba-123', ENVIRONMENT: 'production' };
async function call(body, tok='tok-prueba-123'){ const r = await onRequestPost({ request: new Request('https://x.dev/mcp',{method:'POST',headers:{Authorization:`Bearer ${tok}`,'Content-Type':'application/json'},body:JSON.stringify(body)}), env }); const t=await r.text(); return [r.status,t?JSON.parse(t):null]; }
const tool=(name,args)=>call({jsonrpc:'2.0',id:9,method:'tools/call',params:{name,arguments:args}});
const txt=r=>r[1].result?.content?.[0]?.text;
console.log('sin token', (await call({jsonrpc:'2.0',id:1,method:'ping'},'malo'))[0]);
console.log('init', JSON.stringify((await call({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}}))[1].result.protocolVersion));
console.log('notif', (await call({jsonrpc:'2.0',method:'notifications/initialized'}))[0]);
console.log('tools', (await call({jsonrpc:'2.0',id:2,method:'tools/list'}))[1].result.tools.length);
const platos = JSON.parse(txt(await tool('ver_contenido',{seccion:'platos'})));
const lista = Array.isArray(platos)?platos:(platos.data??platos.items??platos);
console.log('platos', lista.length, JSON.stringify(lista[0]).slice(0,160));
const p = lista[0];
const up = await tool('actualizar',{seccion:'platos',id:p.id,campos:{price:99000}});
console.log('actualizar', up[1].result.isError??false, JSON.parse(txt(up)).price);
console.log('campo no permitido', txt(await tool('actualizar',{seccion:'platos',id:p.id,campos:{deleted_at:1}})));
const oc = await tool('ocultar',{seccion:'platos',id:p.id}); console.log('ocultar visible=', JSON.parse(txt(oc)).visible);
console.log('mostrar visible=', JSON.parse(txt(await tool('mostrar',{seccion:'platos',id:p.id}))).visible);
console.log('ajuste', txt(await tool('actualizar_ajuste',{clave:'phone',valor:'+595 983 327600'})).slice(0,120));
console.log('contacto', txt(await tool('ver_contenido',{seccion:'contacto'})).slice(0,120));
console.log('seccion mala', txt(await tool('ocultar',{seccion:'usuarios',id:'1'})));
console.log('publicar', txt(await tool('publicar',{})).slice(0,200));
console.log('publicaciones', txt(await tool('ver_publicaciones',{})).slice(0,150));
console.log('borrar', txt(await tool('borrar',{seccion:'platos',id:p.id})));
