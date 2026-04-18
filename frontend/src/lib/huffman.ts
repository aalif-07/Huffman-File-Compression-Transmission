// Lightweight Huffman coding implementation for in-browser file compression demo.

interface HNode {
  char?: number;
  freq: number;
  left?: HNode;
  right?: HNode;
}

function buildFreq(bytes: Uint8Array): Map<number, number> {
  const map = new Map<number, number>();
  for (const b of bytes) map.set(b, (map.get(b) ?? 0) + 1);
  return map;
}

function buildTree(freq: Map<number, number>): HNode | null {
  const nodes: HNode[] = Array.from(freq.entries()).map(([char, f]) => ({ char, freq: f }));
  if (nodes.length === 0) return null;
  if (nodes.length === 1) {
    return { freq: nodes[0].freq, left: nodes[0] };
  }
  while (nodes.length > 1) {
    nodes.sort((a, b) => a.freq - b.freq);
    const a = nodes.shift()!;
    const b = nodes.shift()!;
    nodes.push({ freq: a.freq + b.freq, left: a, right: b });
  }
  return nodes[0];
}

function buildCodes(node: HNode | null, prefix = "", map: Map<number, string> = new Map()) {
  if (!node) return map;
  if (node.char !== undefined) {
    map.set(node.char, prefix || "0");
    return map;
  }
  if (node.left) buildCodes(node.left, prefix + "0", map);
  if (node.right) buildCodes(node.right, prefix + "1", map);
  return map;
}

const MAGIC = 0x48554646; // "HUFF"

export interface CompressResult {
  data: Uint8Array;
  originalSize: number;
  compressedSize: number;
  ratio: number;
  uniqueBytes: number;
}

export function compress(input: Uint8Array): CompressResult {
  const freq = buildFreq(input);
  const tree = buildTree(freq);
  const codes = buildCodes(tree);

  // bit string
  let bits = "";
  for (const b of input) bits += codes.get(b) ?? "";
  const padding = (8 - (bits.length % 8)) % 8;
  bits += "0".repeat(padding);

  const byteLen = bits.length / 8;
  const body = new Uint8Array(byteLen);
  for (let i = 0; i < byteLen; i++) {
    body[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }

  // header: magic(4) | origLen(4) | padding(1) | tableCount(2) | [byte(1)|freq(4)]*
  const entries = Array.from(freq.entries());
  const headerLen = 4 + 4 + 1 + 2 + entries.length * 5;
  const out = new Uint8Array(headerLen + body.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIC);
  dv.setUint32(4, input.length);
  dv.setUint8(8, padding);
  dv.setUint16(9, entries.length);
  let off = 11;
  for (const [byte, f] of entries) {
    dv.setUint8(off, byte);
    dv.setUint32(off + 1, f);
    off += 5;
  }
  out.set(body, headerLen);

  return {
    data: out,
    originalSize: input.length,
    compressedSize: out.length,
    ratio: input.length === 0 ? 0 : 1 - out.length / input.length,
    uniqueBytes: entries.length,
  };
}

export interface DecompressResult {
  data: Uint8Array;
  originalSize: number;
  compressedSize: number;
}

export function decompress(input: Uint8Array): DecompressResult {
  if (input.length < 11) throw new Error("File too small to be a valid .huff archive.");
  const dv = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const magic = dv.getUint32(0);
  if (magic !== MAGIC) throw new Error("Invalid file format. Expected a .huff archive.");
  const origLen = dv.getUint32(4);
  const padding = dv.getUint8(8);
  const tableCount = dv.getUint16(9);
  const freq = new Map<number, number>();
  let off = 11;
  for (let i = 0; i < tableCount; i++) {
    const byte = dv.getUint8(off);
    const f = dv.getUint32(off + 1);
    freq.set(byte, f);
    off += 5;
  }
  const tree = buildTree(freq);
  const body = input.subarray(off);

  let bits = "";
  for (const b of body) bits += b.toString(2).padStart(8, "0");
  bits = bits.slice(0, bits.length - padding);

  const out = new Uint8Array(origLen);
  let node = tree;
  let i = 0;
  if (!node) return { data: out, originalSize: origLen, compressedSize: input.length };
  // Single-symbol edge case
  if (tableCount === 1 && node.left && node.left.char !== undefined) {
    out.fill(node.left.char);
    return { data: out, originalSize: origLen, compressedSize: input.length };
  }
  for (const bit of bits) {
    if (i >= origLen) break;
    node = bit === "0" ? node!.left! : node!.right!;
    if (node.char !== undefined) {
      out[i++] = node.char;
      node = tree;
    }
  }
  return { data: out, originalSize: origLen, compressedSize: input.length };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}
