/** Read a ZIP file in the browser and turn it into one HTML page. */

const TEXT_DECODER = new TextDecoder();

function findEndOfCentralDirectory(buffer: ArrayBuffer): number {
  const view = new DataView(buffer);
  const min = Math.max(0, buffer.byteLength - 65557);
  for (let offset = buffer.byteLength - 22; offset >= min; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }
  throw new Error("This is not a valid ZIP file.");
}

function readUint16(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const DecompressionStreamCtor = (globalThis as { DecompressionStream?: new (format: string) => TransformStream })
    .DecompressionStream;
  if (!DecompressionStreamCtor) throw new Error("ZIP decompression is not supported in this browser.");
  const stream = new DecompressionStreamCtor("deflate-raw");
  const writer = stream.writable.getWriter();
  const pumping = (async () => {
    await writer.write(data);
    await writer.close();
  })();
  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const result = await reader.read();
    if (result.done) break;
    chunks.push(result.value);
    total += result.value.byteLength;
  }
  await pumping;
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

/** Read every file in a ZIP into a map of path -> bytes. */
export async function unzipZip(file: File): Promise<Map<string, Uint8Array>> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const eocd = findEndOfCentralDirectory(buffer);
  const entryCount = readUint16(view, eocd + 10);
  const centralOffset = readUint32(view, eocd + 16);

  const entries = new Map<string, Uint8Array>();
  let cursor = centralOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (readUint32(view, cursor) !== 0x02014b50) throw new Error("The ZIP central directory is damaged.");
    const method = readUint16(view, cursor + 10);
    const compressedSize = readUint32(view, cursor + 20);
    const uncompressedSize = readUint32(view, cursor + 24);
    const nameLength = readUint16(view, cursor + 28);
    const extraLength = readUint16(view, cursor + 30);
    const commentLength = readUint16(view, cursor + 32);
    const localOffset = readUint32(view, cursor + 42);
    const name = TEXT_DECODER.decode(new Uint8Array(buffer, cursor + 46, nameLength));
    cursor += 46 + nameLength + extraLength + commentLength;

    if (name.endsWith("/")) continue;

    const localView = new DataView(buffer, localOffset);
    if (readUint32(localView, 0) !== 0x04034b50) throw new Error("A file header is damaged.");
    const localNameLength = readUint16(localView, 26);
    const localExtraLength = readUint16(localView, 28);
    const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = new Uint8Array(buffer, dataOffset, compressedSize);

    let bytes: Uint8Array;
    if (method === 0) {
      bytes = compressed.slice(0, uncompressedSize);
    } else if (method === 8) {
      bytes = await inflateRaw(compressed);
    } else {
      throw new Error(`The file “${name}” uses an unsupported compression method.`);
    }
    entries.set(name.replace(/^\.?\//, ""), bytes);
  }
  return entries;
}

function normalizePath(path: string): string {
  const parts = path.split("/");
  const result: string[] = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      result.pop();
      continue;
    }
    result.push(part);
  }
  return result.join("/");
}

function mimeFor(path: string): string {
  const ext = path.toLowerCase().split(".").pop() ?? "";
  const map: Record<string, string> = {
    html: "text/html",
    htm: "text/html",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
    json: "application/json",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    ico: "image/x-icon",
    avif: "image/avif",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf",
    otf: "font/otf",
    eot: "application/vnd.ms-fontobject",
  };
  return map[ext] ?? "application/octet-stream";
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const slice = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function dataUrlFor(bytes: Uint8Array, path: string): string {
  return `data:${mimeFor(path)};base64,${toBase64(bytes)}`;
}

function resolveAssetUrl(value: string, baseDir: string, zip: Map<string, Uint8Array>): string {
  const trimmed = value.trim();
  if (/^(https?:|data:|\/\/|#|mailto:|javascript:)/i.test(trimmed)) return trimmed;
  const target = normalizePath(baseDir + trimmed.split("?")[0].split("#")[0]);
  const bytes = zip.get(target);
  if (!bytes) return trimmed;
  return dataUrlFor(bytes, target);
}

function rewriteCssUrls(css: string, baseDir: string, zip: Map<string, Uint8Array>): string {
  return css.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (_match, quote, url) => {
    const resolved = resolveAssetUrl(url, baseDir, zip);
    return `url(${quote}${resolved}${quote})`;
  });
}

/** Build one HTML document from a ZIP, with CSS and assets inlined. */
/** Write a ZIP file (stored, uncompressed) from a list of named entries. */
export function createZip(entries: { name: string; data: Uint8Array }[]): Uint8Array {
  function crc32(data: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < data.length; i += 1) {
      crc ^= data[i];
      for (let j = 0; j < 8; j += 1) {
        if (crc & 1) crc = (crc >>> 1) ^ 0xedb88320;
        else crc >>>= 1;
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  const records: { name: string; crc: number; size: number; offset: number }[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    records.push({ name: entry.name, crc, size, offset });
    parts.push(local);
    parts.push(entry.data);
    offset += local.length + size;
  }

  const cdStart = offset;
  const cdParts: Uint8Array[] = [];
  for (const rec of records) {
    const nameBytes = encoder.encode(rec.name);
    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, rec.crc, true);
    cv.setUint32(20, rec.size, true);
    cv.setUint32(24, rec.size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, rec.offset, true);
    central.set(nameBytes, 46);
    cdParts.push(central);
    offset += central.length;
  }
  const cdSize = offset - cdStart;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, records.length, true);
  ev.setUint16(10, records.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdStart, true);
  ev.setUint16(20, 0, true);

  const total = offset + 22;
  const result = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) {
    result.set(part, pos);
    pos += part.length;
  }
  for (const part of cdParts) {
    result.set(part, pos);
    pos += part.length;
  }
  result.set(eocd, pos);
  return result;
}

export async function zipToHtml(file: File): Promise<string> {
  const zip = await unzipZip(file);
  const names = [...zip.keys()];
  const indexName =
    names.find((name) => name.toLowerCase() === "index.html") ??
    names.find((name) => name.toLowerCase().endsWith("/index.html")) ??
    names.find((name) => name.toLowerCase().endsWith(".html"));
  if (!indexName) throw new Error("The ZIP does not contain an HTML file.");

  const baseDir = indexName.includes("/") ? indexName.slice(0, indexName.lastIndexOf("/") + 1) : "";
  let html = TEXT_DECODER.decode(zip.get(indexName)!);

  const cssFiles = names.filter((name) => name.toLowerCase().endsWith(".css"));
  let css = "";
  for (const cssName of cssFiles) {
    const cssDir = cssName.includes("/") ? cssName.slice(0, cssName.lastIndexOf("/") + 1) : "";
    css += `\n/* ${cssName} */\n${rewriteCssUrls(TEXT_DECODER.decode(zip.get(cssName)!), cssDir, zip)}`;
  }
  if (css) {
    if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, `<style>${css}</style></head>`);
    else html = `<style>${css}</style>${html}`;
  }

  html = html.replace(/(src|href)\s*=\s*"([^"]+)"/gi, (_match, attr, value) => `${attr}="${resolveAssetUrl(value, baseDir, zip)}"`);
  html = html.replace(/(src|href)\s*=\s*'([^']+)'/gi, (_match, attr, value) => `${attr}='${resolveAssetUrl(value, baseDir, zip)}'`);

  return html;
}
