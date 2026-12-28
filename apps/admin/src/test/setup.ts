import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// O Vitest roda sem `globals`, então a limpeza automática da Testing Library não se registra.
afterEach(cleanup);

// O Router rola a página ao navegar, e o jsdom não implementa isso.
window.scrollTo = vi.fn();
