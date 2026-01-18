export {};

declare global {
  interface Window {
    
    browser: {
      navigate: (url: string) => void;
      back: () => void;
      forward: () => void;
      reload: () => void;
      home: () => void;
      onUrlChange: (cb: (url: string) => void) => void;
      onLoading: (cb: (loading: boolean) => void) => void;
    };
    
    
    windowControls: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
    };
  }
}