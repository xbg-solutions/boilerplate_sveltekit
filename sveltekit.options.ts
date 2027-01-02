// sveltekit.options.ts
// Options for the sveltekit() Vite plugin. SvelteKit 3 no longer reads
// svelte.config.js; what used to sit under `kit` is now top-level here. Kept in
// its own file so the vitest configs can share the compiler options.
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import staticAdapter from '@sveltejs/adapter-static';
import type { sveltekit } from '@sveltejs/kit/vite';

type SvelteKitOptions = NonNullable<Parameters<typeof sveltekit>[0]>;

export const svelteOptions = {
  preprocess: vitePreprocess(),

  compilerOptions: {
    // The blocks/ gallery uses href="#" placeholder links by design (downstream
    // apps swap in real routes). Silence only that advisory; every other a11y
    // warning stays live.
    warningFilter: (warning) =>
      !(warning.code === 'a11y_invalid_attribute' && warning.message.includes("'#'"))
  }
} satisfies SvelteKitOptions;

export const svelteKitOptions = {
  ...svelteOptions,

  adapter: staticAdapter({
    pages: 'build',
    assets: 'build',
    fallback: 'index.html',
    precompress: false,
    strict: false
  }),

  alias: {
    $lib: 'src/lib',
    $components: 'src/lib/components',
    // Keep your other aliases...
  },

  paths: {
    base: '',
    assets: ''
  },

  // Canonical CSP for the built app. Hash mode is required so SvelteKit can
  // hash its inline hydration script — a CSP delivered from anywhere else
  // (e.g. a hosting header) cannot know those hashes and would break the app.
  // firebase.json intentionally carries only `frame-ancestors` (a directive
  // that is ignored in <meta> CSP), everything else lives here.
  csp: {
    mode: 'hash',
    directives: {
      'default-src': ['self'],
      'script-src': ['self', 'https://www.google.com', 'https://*.google.com', 'https://www.gstatic.com', 'https://*.gstatic.com', 'https://*.googleapis.com'],
      'script-src-elem': ['self', 'https://www.google.com', 'https://*.google.com', 'https://www.gstatic.com', 'https://*.gstatic.com', 'https://*.googleapis.com'],
      'style-src': ['self', 'unsafe-inline', 'https://fonts.googleapis.com'],
      'font-src': ['self', 'https://fonts.gstatic.com', 'data:'],
      'img-src': ['self', 'data:', 'blob:', 'https:'],
      'connect-src': ['self', 'https://*.googleapis.com', 'wss://*.googleapis.com', 'https://*.firebaseapp.com', 'https://*.firebaseio.com', 'wss://*.firebaseio.com', 'https://*.cloudfunctions.net', 'https://www.google.com', 'https://*.google.com', 'https://www.gstatic.com', 'https://*.gstatic.com'],
      'frame-src': ['self', 'https://www.google.com', 'https://*.google.com', 'https://*.firebaseapp.com'],
      'worker-src': ['self', 'blob:'],
      'object-src': ['none'],
      'base-uri': ['self'],
      'form-action': ['self'],
      'manifest-src': ['self'],
      'media-src': ['self']
    }
  },

  // Disable SvelteKit's loading indicator to prevent the browser-level rectangle
  version: {
    name: Date.now().toString(), // Ensures a unique version on each build
    pollInterval: 0 // Disable polling - which means no progress indicator
  },

  prerender: {
    entries: [],
    handleMissingId: 'ignore'
  }
} satisfies SvelteKitOptions;
