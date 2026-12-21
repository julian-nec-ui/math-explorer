// (it. 989) types for the vendored qrcode-generator 1.4.4 (Kazuhiko Arase, MIT) — only what the app uses
type TypeNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20;
type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
interface QRCode {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}
declare function qrcode(typeNumber: TypeNumber, errorCorrectionLevel: ErrorCorrectionLevel): QRCode;
export default qrcode;
