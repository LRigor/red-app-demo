declare module 'canvas-confetti' {
  type Options = {
    particleCount?: number;
    spread?: number;
    startVelocity?: number;
    decay?: number;
    scalar?: number;
    origin?: { y?: number; x?: number };
    colors?: string[];
  };

  type ConfettiFn = (options?: Options) => void;

  const confetti: ConfettiFn;
  export default confetti;
}
