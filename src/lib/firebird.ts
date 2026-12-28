export interface Header {
  pageSize: number;
  ods: number;
  release: "2.5" | "3.0" | "4.0 / 5.0" | null;
  validPage: boolean;
}

/** Page sizes the engine accepts. */
const PAGE_SIZES = [4096, 8192, 16384, 32768];

/** Bytes 16 to 19 of the file: two little-endian 16-bit numbers, page size and on-disk structure version. */
export function readHeader(bytes: readonly number[]): Header {
  const pageSize = bytes[0] | (bytes[1] << 8);
  const raw = bytes[2] | (bytes[3] << 8);
  const ods = raw & 0x7fff; // the top bit only says "this is Firebird, not InterBase"
  const release = ods === 11 ? "2.5" : ods === 12 ? "3.0" : ods === 13 ? "4.0 / 5.0" : null;
  return { pageSize, ods, release, validPage: PAGE_SIZES.includes(pageSize) };
}
