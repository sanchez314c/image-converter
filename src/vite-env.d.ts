/// <reference types="vite/client" />

// Electron extends the File Web API with a `path` property that resolves to the
// local filesystem path of the dropped file. This is not in the standard TS DOM
// types, so we augment it here.
interface File {
  readonly path: string;
}

declare module '*.png' {
  const value: string;
  export default value;
}

declare module '*.jpg' {
  const value: string;
  export default value;
}

declare module '*.jpeg' {
  const value: string;
  export default value;
}

declare module '*.gif' {
  const value: string;
  export default value;
}

declare module '*.svg' {
  const value: string;
  export default value;
}

declare module '*.webp' {
  const value: string;
  export default value;
}
