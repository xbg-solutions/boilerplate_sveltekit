// SvelteKit 3 renamed $app/environment to $app/env and keeps the old name as a
// runtime alias without types. Components here are shared with products still on
// SvelteKit 2, which only has the old name, so the old name stays and is typed
// here. Move to $app/env once every consumer is on SvelteKit 3.
declare module '$app/environment' {
  export * from '$app/env';
}
