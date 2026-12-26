/** The build copies these files beside the app and gives each import its address (`tools/build-app.ts`). */

declare module '*.bin' {
  const address: string;
  export default address;
}
declare module '*.json' {
  const address: string;
  export default address;
}
declare module '*.webp' {
  const address: string;
  export default address;
}
declare module '*.mp3' {
  const address: string;
  export default address;
}
