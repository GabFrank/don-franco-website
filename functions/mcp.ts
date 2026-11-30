/**
 * Servidor MCP (Model Context Protocol, transporte "streamable HTTP" sin estado).
 *
 * POST /mcp con JSON-RPC 2.0. Envuelve la API de /api/* llamando a sus mismos
 * handlers (misma validación y lista blanca de campos), con la misma autenticación:
 * Authorization: Bearer <ADMIN_API_TOKEN> o Cloudflare Access.
 *
 * Herramientas de lectura: ver_contenido, ver_publicaciones.
 * Herramientas que cambian datos: crear, actualizar, ocultar, mostrar, borrar,
 * actualizar_contacto, actualizar_ajuste, publicar.
 * Los cambios quedan en la base (D1) y se ven en la web después de publicar.
 */

import { requireAuth, type Env } from './_shared/auth';

import * as textBlocks from './api/text-blocks';
import * as textBlock from './api/text-blocks/[id]';
import * as menuCategories from './api/menu-categories';
import * as menuCategory from './api/menu-categories/[id]';
import * as menuItems from './api/menu-items';
import * as menuItem from './api/menu-items/[id]';
import * as menuPages from './api/menu-pages';
import * as menuPage from './api/menu-pages/[id]';
import * as beers from './api/beers';
import * as beer from './api/beers/[id]';
import * as galleryImages from './api/gallery-images';
import * as galleryImage from './api/gallery-images/[id]';
import * as reviewQuotes from './api/review-quotes';
import * as reviewQuote from './api/review-quotes/[id]';
import * as images from './api/images';
import * as image from './api/images/[id]';
import * as contactInfo from './api/contact-info';
import * as settings from './api/settings';
import * as setting from './api/settings/[key]';
import * as reviewStats from './api/review-stats';
import * as publish from './api/publish';

type Handler = (ctx: any) => Promise<Response> | Response;
interface ListModule { onRequestGet?: Handler; onRequestPost?: Handler }
interface ItemModule { onRequestPut?: Handler; onRequestDelete?: Handler }

/** Secciones editables: nombre en español → endpoints de la API */
const SECCIONES: Record<string, { path: string; list: ListModule; item: ItemModule; campos: string }> = {
  textos: { path: 'text-blocks', list: textBlocks, item: textBlock, campos: 'body, visible, sort_order' },
  categorias_menu: { path: 'menu-categories', list: menuCategories, item: menuCategory, campos: 'name, description, visible, sort_order' },
  platos: { path: 'menu-items', list: menuItems, item: menuItem, campos: 'category_id, name, description, price (₲, entero), image_id, visible, sort_order' },
  paginas_menu: { path: 'menu-pages', list: menuPages, item: menuPage, campos: 'slug, title, description, image_id, visible, sort_order' },
  cervezas: { path: 'beers', list: beers, item: beer, campos: 'name, style, notes, image_id, visible, sort_order' },
  galeria: { path: 'gallery-images', list: galleryImages, item: galleryImage, campos: 'image_id, caption, visible, sort_order' },
  resenas: { path: 'review-quotes', list: reviewQuotes, item: reviewQuote, campos: 'author, text, rating, source, source_url, visible, sort_order' },
  imagenes: { path: 'images', list: images, item: image, campos: 'alt, title, visible, sort_order, r2_key, section' },
};
const NOMBRES_SECCION = Object.keys(SECCIONES);
const SOLO_LECTURA = ['contacto', 'ajustes', 'nota_resenas'];

const PROTOCOLOS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const SERVER_INFO = { name: 'don-franco-web', version: '1.0.0' };

const seccionProp = { type: 'string', enum: NOMBRES_SECCION, description: 'Qué parte de la web' };
const idProp = { type: 'string', description: 'id del registro (sale en ver_contenido)' };

const TOOLS = [
  {
    name: 'ver_contenido',
    description:
      'Lee el contenido de la web, incluido lo oculto. Secciones: ' +
      [...NOMBRES_SECCION, ...SOLO_LECTURA].join(', ') + '.',
    inputSchema: {
      type: 'object',
      properties: { seccion: { type: 'string', enum: [...NOMBRES_SECCION, ...SOLO_LECTURA] } },
      required: ['seccion'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'ver_publicaciones',
    description: 'Últimas publicaciones de la web (cuándo y quién publicó).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'actualizar',
    description:
      'Cambia campos de un registro (por ejemplo el precio de un plato). Campos por sección: ' +
      NOMBRES_SECCION.map((s) => `${s}: ${SECCIONES[s].campos}`).join('; ') + '.',
    inputSchema: {
      type: 'object',
      properties: { seccion: seccionProp, id: idProp, campos: { type: 'object', description: 'Solo los campos a cambiar' } },
      required: ['seccion', 'id', 'campos'],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
  {
    name: 'crear',
    description: 'Agrega un registro nuevo (un plato, una cerveza, un texto...). Mismos campos que en actualizar.',
    inputSchema: {
      type: 'object',
      properties: { seccion: seccionProp, campos: { type: 'object' } },
      required: ['seccion', 'campos'],
    },
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
  {
    name: 'ocultar',
    description: 'Oculta un registro de la web sin borrarlo (por ejemplo un plato sin stock).',
    inputSchema: { type: 'object', properties: { seccion: seccionProp, id: idProp }, required: ['seccion', 'id'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
  {
    name: 'mostrar',
    description: 'Vuelve a mostrar en la web un registro oculto.',
    inputSchema: { type: 'object', properties: { seccion: seccionProp, id: idProp }, required: ['seccion', 'id'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
  {
    name: 'borrar',
    description: 'Borra un registro (borrado lógico: se puede recuperar desde el panel).',
    inputSchema: { type: 'object', properties: { seccion: seccionProp, id: idProp }, required: ['seccion', 'id'] },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'actualizar_contacto',
    description: 'Cambia los datos de contacto: whatsapp, address, hours.',
    inputSchema: {
      type: 'object',
      properties: { campos: { type: 'object', description: '{whatsapp?, address?, hours?}' } },
      required: ['campos'],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
  {
    name: 'actualizar_ajuste',
    description: 'Cambia un ajuste del sitio (clave → valor), por ejemplo phone.',
    inputSchema: {
      type: 'object',
      properties: { clave: { type: 'string' }, valor: { type: 'string' } },
      required: ['clave', 'valor'],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
  {
    name: 'publicar',
    description: 'Publica los cambios: vuelve a armar la web con el contenido de la base (tarda 1 a 2 minutos).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
];

class ToolError extends Error {}

function rpcResult(id: unknown, result: unknown): Response {
  return json({ jsonrpc: '2.0', id, result });
}

function rpcError(id: unknown, code: number, message: string, status = 200): Response {
  return json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status);
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** Llama al handler de la API con la autenticación de la request original */
async function callApi(
  handler: Handler | undefined,
  original: Request,
  env: Env,
  apiPath: string,
  method: string,
  params: Record<string, string> = {},
  body?: unknown
): Promise<unknown> {
  if (!handler) throw new ToolError('Esa operación no existe para esta sección');
  const url = new URL(`/api/${apiPath}`, original.url);
  if (method === 'GET') url.searchParams.set('includeHidden', 'true');
  const headers = new Headers();
  for (const h of ['Authorization', 'X-Admin-Api-Token', 'Cf-Access-Jwt-Assertion', 'Cookie']) {
    const v = original.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  const request = new Request(url.toString(), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await handler({ request, env, params, data: {}, next: () => undefined, waitUntil: () => undefined });
  const text = await res.text();
  let data: unknown = text;
  try { data = JSON.parse(text); } catch { /* texto plano */ }
  if (!res.ok) {
    const msg = typeof data === 'object' && data && 'error' in data ? String((data as any).error) : text;
    throw new ToolError(`La API respondió ${res.status}: ${msg}`);
  }
  return data;
}

function seccion(args: any) {
  const s = SECCIONES[String(args?.seccion ?? '')];
  if (!s) throw new ToolError(`Sección inválida. Usá una de: ${NOMBRES_SECCION.join(', ')}`);
  return s;
}

function needId(args: any): string {
  const id = args?.id;
  if (typeof id !== 'string' || !id) throw new ToolError('Falta el id');
  return id;
}

function needObject(v: unknown, name: string): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new ToolError(`«${name}» tiene que ser un objeto`);
  return v as Record<string, unknown>;
}

async function runTool(name: string, args: any, request: Request, env: Env): Promise<unknown> {
  switch (name) {
    case 'ver_contenido': {
      const s = String(args?.seccion ?? '');
      if (s === 'contacto') return callApi(contactInfo.onRequestGet, request, env, 'contact-info', 'GET');
      if (s === 'ajustes') return callApi(settings.onRequestGet, request, env, 'settings', 'GET');
      if (s === 'nota_resenas') return callApi(reviewStats.onRequestGet, request, env, 'review-stats', 'GET');
      const sec = seccion(args);
      return callApi(sec.list.onRequestGet, request, env, sec.path, 'GET');
    }
    case 'ver_publicaciones':
      return callApi(publish.onRequestGet, request, env, 'publish', 'GET');
    case 'actualizar': {
      const sec = seccion(args);
      const id = needId(args);
      return callApi(sec.item.onRequestPut, request, env, `${sec.path}/${id}`, 'PUT', { id }, needObject(args.campos, 'campos'));
    }
    case 'crear': {
      const sec = seccion(args);
      return callApi(sec.list.onRequestPost, request, env, sec.path, 'POST', {}, needObject(args.campos, 'campos'));
    }
    case 'ocultar':
    case 'mostrar': {
      const sec = seccion(args);
      const id = needId(args);
      return callApi(sec.item.onRequestPut, request, env, `${sec.path}/${id}`, 'PUT', { id }, { visible: name === 'mostrar' ? 1 : 0 });
    }
    case 'borrar': {
      const sec = seccion(args);
      const id = needId(args);
      return callApi(sec.item.onRequestDelete, request, env, `${sec.path}/${id}`, 'DELETE', { id });
    }
    case 'actualizar_contacto':
      return callApi(contactInfo.onRequestPut, request, env, 'contact-info', 'PUT', {}, needObject(args?.campos, 'campos'));
    case 'actualizar_ajuste': {
      const clave = String(args?.clave ?? '');
      if (!/^[a-z0-9_.-]{1,60}$/i.test(clave)) throw new ToolError('Clave inválida');
      return callApi(setting.onRequestPut, request, env, `settings/${encodeURIComponent(clave)}`, 'PUT', { key: clave }, { value: String(args?.valor ?? '') });
    }
    case 'publicar':
      return callApi(publish.onRequestPost, request, env, 'publish', 'POST', {}, {});
    default:
      throw new ToolError(`Herramienta desconocida: ${name}`);
  }
}

async function handleMessage(msg: any, request: Request, env: Env): Promise<Response | null> {
  const { id, method, params } = msg ?? {};
  if (msg?.jsonrpc !== '2.0' || typeof method !== 'string') {
    return rpcError(id, -32600, 'Invalid Request');
  }
  const isNotification = id === undefined || id === null;

  switch (method) {
    case 'initialize': {
      const pedido = params?.protocolVersion;
      return rpcResult(id, {
        protocolVersion: PROTOCOLOS.includes(pedido) ? pedido : PROTOCOLOS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'Contenido de la web de Don Franco Restaurante. Leé con ver_contenido antes de cambiar algo; ' +
          'los cambios se ven en la web recién después de publicar.',
      });
    }
    case 'ping':
      return rpcResult(id, {});
    case 'tools/list':
      return rpcResult(id, { tools: TOOLS });
    case 'tools/call': {
      const name = String(params?.name ?? '');
      if (!TOOLS.some((t) => t.name === name)) return rpcError(id, -32602, `Unknown tool: ${name}`);
      try {
        const data = await runTool(name, params?.arguments ?? {}, request, env);
        return rpcResult(id, { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
      } catch (e) {
        const text = e instanceof ToolError ? e.message : 'Error interno';
        if (!(e instanceof ToolError)) console.error('[mcp] tool error', e);
        return rpcResult(id, { content: [{ type: 'text', text }], isError: true });
      }
    }
    default:
      if (isNotification) return null;
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const auth = await requireAuth(request, env);
  if (auth instanceof Response) return auth;

  let body: any;
  try {
    body = await request.json();
  } catch {
    return rpcError(null, -32700, 'Parse error', 400);
  }

  if (Array.isArray(body)) {
    const out: unknown[] = [];
    for (const m of body) {
      const r = await handleMessage(m, request, env);
      if (r) out.push(await r.json());
    }
    return out.length ? json(out) : new Response(null, { status: 202 });
  }

  const res = await handleMessage(body, request, env);
  return res ?? new Response(null, { status: 202 });
};

/** Sin sesiones ni stream del servidor: GET y DELETE no se usan */
const methodNotAllowed: PagesFunction<Env> = async () =>
  new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
export const onRequestGet = methodNotAllowed;
export const onRequestDelete = methodNotAllowed;
