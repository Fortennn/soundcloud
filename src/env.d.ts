/// <reference types="vite/client" />

import type { DesktopBridge } from '../shared/desktop';

declare global {
  interface Window {
    desktop?: DesktopBridge;
  }
}

declare module '*.glsl' {
  const src: string;
  export default src;
}

declare module '*.frag' {
  const src: string;
  export default src;
}

declare module '*.vert' {
  const src: string;
  export default src;
}

export {};
