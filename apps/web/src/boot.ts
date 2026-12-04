// OWNER: Elsa & Sosi | TASK: B2 | STATUS: stub
// Lazy-loads the secondary view module into a separate neutral chunk (c-[hash].js).
// MemoryRouter will be used only inside the lazy app chunk, keeping browser history neutral.

export const loadSecondaryModule = () => import('./app/index.js');
