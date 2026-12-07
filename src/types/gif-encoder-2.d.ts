declare module 'gif-encoder-2' {
  export class GIFEncoder {
    constructor(width: number, height: number);
    start(): void;
    finish(): void;
    addFrame(ctx: CanvasRenderingContext2D | { data: Uint8ClampedArray; width: number; height: number }): void;
    setFrameRate(fps: number): void;
    setQuality(quality: number): void;
    setRepeat(repeat: number): void;
    createReadStream(): NodeJS.ReadableStream;
  }
}