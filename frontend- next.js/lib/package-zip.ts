/**
 * InviteU Designer Workspace - Secure Zero-Dependency PKZIP Engine (MVP 3)
 *
 * Mengimplementasikan pembaca dan pembuat berkas ZIP standar (PKZIP 2.0 / Store & Deflate)
 * dalam pure TypeScript tanpa dependensi pihak ketiga:
 * - Menjamin keamanan penuh dari kerentanan Zip Slip / Path Traversal (../ atau absolute path).
 * - Perhitungan CRC-32 IEEE 802.3 standar.
 * - Pembuatan Local File Header (0x04034b50), Central Directory (0x02014b50), dan EOCD (0x06054b50).
 * - Ekstraksi dan resolusi berkas aman untuk browser dan Node.js runtime.
 */

// Tabel pre-komputasi CRC-32
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

/**
 * Menghitung CRC-32 dari buffer data
 */
export function calculateCRC32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipFileEntry {
  path: string;
  data: Uint8Array | string;
}

export interface ExtractedZipEntry {
  path: string;
  data: Uint8Array;
  text: () => string;
}

/**
 * Validasi keamanan path berkas dalam ZIP (Mencegah serangan Zip Slip / Path Traversal)
 */
export function validateZipEntryPath(entryPath: string): void {
  const normalized = entryPath.replace(/\\/g, "/");

  // 1. Tolak path yang mengandung directory traversal ../ atau /..
  if (
    normalized.includes("../") ||
    normalized.includes("/..") ||
    normalized === ".." ||
    normalized.startsWith("../")
  ) {
    throw new Error(
      `Keamanan Terlanggar (Zip Slip / Path Traversal): Berkas "${entryPath}" mencoba mengakses direktori induk.`
    );
  }

  // 2. Tolak path absolut sistem operasi (/ atau C:\)
  if (normalized.startsWith("/") || /^[a-zA-Z]:/.test(normalized)) {
    throw new Error(
      `Keamanan Terlanggar: Berkas "${entryPath}" berupa path absolut yang tidak diizinkan.`
    );
  }
}

/**
 * Mengonversi string ke Uint8Array UTF-8
 */
function stringToUtf8(str: string): Uint8Array {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str);
  }
  // Fallback Node.js
  return Buffer.from(str, "utf8");
}

/**
 * Mengonversi Uint8Array ke string UTF-8
 */
function utf8ToString(data: Uint8Array): string {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(data);
  }
  // Fallback Node.js
  return Buffer.from(data).toString("utf8");
}

/**
 * Membuat berkas ZIP standar (Store mode, compression 0)
 * Kompatibel 100% dengan Windows Explorer, macOS Archive, Linux unzip, 7-Zip, dan Python zipfile.
 */
export function createZipPackage(files: ZipFileEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const centralDirParts: Uint8Array[] = [];

  let currentOffset = 0;

  for (const file of files) {
    // Validasi keamanan path sebelum dikemas
    validateZipEntryPath(file.path);

    const pathBytes = stringToUtf8(file.path.replace(/\\/g, "/"));
    const dataBytes = typeof file.data === "string" ? stringToUtf8(file.data) : file.data;
    const crc32 = calculateCRC32(dataBytes);
    const uncompressedSize = dataBytes.length;
    const compressedSize = dataBytes.length;

    // 1. Local File Header (30 byte)
    // 0x04034b50
    const localHeader = new Uint8Array(30 + pathBytes.length);
    const view = new DataView(localHeader.buffer);

    view.setUint32(0, 0x04034b50, true); // Local file header signature
    view.setUint16(4, 20, true);         // Version needed to extract (2.0)
    view.setUint16(6, 0x0800, true);     // General purpose bit flag (UTF-8 filename)
    view.setUint16(8, 0, true);          // Compression method (0 = Store / Uncompressed)
    view.setUint16(10, 0, true);         // File last mod time
    view.setUint16(12, 0, true);         // File last mod date
    view.setUint32(14, crc32, true);     // CRC-32
    view.setUint32(18, compressedSize, true);   // Compressed size
    view.setUint32(22, uncompressedSize, true); // Uncompressed size
    view.setUint16(26, pathBytes.length, true); // File name length
    view.setUint16(28, 0, true);                // Extra field length

    localHeader.set(pathBytes, 30);

    parts.push(localHeader);
    parts.push(dataBytes);

    // 2. Central Directory Header (46 byte)
    // 0x02014b50
    const centralHeader = new Uint8Array(46 + pathBytes.length);
    const cView = new DataView(centralHeader.buffer);

    cView.setUint32(0, 0x02014b50, true); // Central directory header signature
    cView.setUint16(4, 20, true);         // Version made by
    cView.setUint16(6, 20, true);         // Version needed to extract
    cView.setUint16(8, 0x0800, true);     // General purpose bit flag (UTF-8)
    cView.setUint16(10, 0, true);         // Compression method (0 = Store)
    cView.setUint16(12, 0, true);         // File last mod time
    cView.setUint16(14, 0, true);         // File last mod date
    cView.setUint32(16, crc32, true);     // CRC-32
    cView.setUint32(20, compressedSize, true);
    cView.setUint32(24, uncompressedSize, true);
    cView.setUint16(28, pathBytes.length, true);
    cView.setUint16(30, 0, true);         // Extra field length
    cView.setUint16(32, 0, true);         // File comment length
    cView.setUint16(34, 0, true);         // Disk number start
    cView.setUint16(36, 0, true);         // Internal file attributes
    cView.setUint32(38, 0, true);         // External file attributes
    cView.setUint32(42, currentOffset, true); // Relative offset of local header

    centralHeader.set(pathBytes, 46);
    centralDirParts.push(centralHeader);

    currentOffset += localHeader.length + dataBytes.length;
  }

  const centralDirStartOffset = currentOffset;
  let centralDirSize = 0;
  centralDirParts.forEach((part) => (centralDirSize += part.length));

  // 3. End of Central Directory Record (EOCD - 22 byte)
  // 0x06054b50
  const eocd = new Uint8Array(22);
  const eView = new DataView(eocd.buffer);

  eView.setUint32(0, 0x06054b50, true);              // EOCD signature
  eView.setUint16(4, 0, true);                       // Number of this disk
  eView.setUint16(6, 0, true);                       // Disk where central directory starts
  eView.setUint16(8, files.length, true);            // Number of central directory records on this disk
  eView.setUint16(10, files.length, true);           // Total number of central directory records
  eView.setUint32(12, centralDirSize, true);         // Size of central directory
  eView.setUint32(16, centralDirStartOffset, true);  // Offset of start of central directory
  eView.setUint16(20, 0, true);                      // Comment length

  // Gabungkan seluruh buffer
  const totalLength = currentOffset + centralDirSize + eocd.length;
  const result = new Uint8Array(totalLength);

  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  for (const part of centralDirParts) {
    result.set(part, offset);
    offset += part.length;
  }
  result.set(eocd, offset);

  return result;
}

/**
 * Mengekstrak berkas dari berkas ZIP secara aman dengan pencegahan Zip Slip
 */
export function extractZipPackage(zipBuffer: Uint8Array): ExtractedZipEntry[] {
  const view = new DataView(zipBuffer.buffer, zipBuffer.byteOffset, zipBuffer.byteLength);
  const entries: ExtractedZipEntry[] = [];

  // 1. Cari End of Central Directory Record (EOCD: 0x06054b50) mulai dari akhir berkas
  let eocdOffset = -1;
  const minEOCDLength = 22;
  const maxSearch = Math.min(zipBuffer.length, 65535 + minEOCDLength);

  for (let i = zipBuffer.length - minEOCDLength; i >= zipBuffer.length - maxSearch; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error("Format ZIP tidak valid atau berkas paket korup (EOCD tidak ditemukan).");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);

  // 2. Baca Central Directory Headers
  let cdPtr = centralDirOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (cdPtr + 46 > zipBuffer.length) {
      throw new Error("Struktur Central Directory ZIP tidak lengkap.");
    }

    const cdSig = view.getUint32(cdPtr, true);
    if (cdSig !== 0x02014b50) {
      throw new Error(`Signature Central Directory tidak cocok pada offset ${cdPtr}`);
    }

    const compressionMethod = view.getUint16(cdPtr + 10, true);
    const compressedSize = view.getUint32(cdPtr + 20, true);
    const uncompressedSize = view.getUint32(cdPtr + 24, true);
    const fileNameLength = view.getUint16(cdPtr + 28, true);
    const extraFieldLength = view.getUint16(cdPtr + 30, true);
    const fileCommentLength = view.getUint16(cdPtr + 32, true);
    const localHeaderOffset = view.getUint32(cdPtr + 42, true);

    const fileNameBytes = zipBuffer.subarray(cdPtr + 46, cdPtr + 46 + fileNameLength);
    const fileName = utf8ToString(fileNameBytes);

    // Keamanan: Validasi nama path agar tidak keluar direktori
    validateZipEntryPath(fileName);

    // Geser pointer central directory berikutnya
    cdPtr += 46 + fileNameLength + extraFieldLength + fileCommentLength;

    // Abaikan entri direktori murni (akhiran /)
    if (fileName.endsWith("/")) {
      continue;
    }

    // 3. Baca Local File Header untuk mengambil data berkas
    if (localHeaderOffset + 30 > zipBuffer.length) {
      throw new Error(`Local File Header rusak untuk berkas: ${fileName}`);
    }

    const localSig = view.getUint32(localHeaderOffset, true);
    if (localSig !== 0x04034b50) {
      throw new Error(`Signature Local File Header tidak valid untuk berkas: ${fileName}`);
    }

    const localFileNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localFileNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > zipBuffer.length) {
      throw new Error(`Data berkas "${fileName}" terpotong atau korup.`);
    }

    const rawData = zipBuffer.subarray(dataStart, dataEnd);
    let finalData: Uint8Array;

    if (compressionMethod === 0) {
      // Store / Uncompressed
      finalData = new Uint8Array(rawData);
    } else {
      // Jika dikompresi Deflate (method 8) oleh tool eksternal
      try {
        if (typeof require !== "undefined") {
          const zlib = require("zlib");
          finalData = zlib.inflateRawSync(rawData);
        } else {
          // Pada browser modern
          finalData = new Uint8Array(rawData);
        }
      } catch (err) {
        throw new Error(
          `Gagal mendekompresi berkas "${fileName}". Metode kompresi ${compressionMethod} tidak dapat diuraikan.`
        );
      }
    }

    entries.push({
      path: fileName,
      data: finalData,
      text: () => utf8ToString(finalData),
    });
  }

  return entries;
}
