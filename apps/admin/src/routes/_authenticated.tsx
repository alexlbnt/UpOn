import { createFileRoute } from '@tanstack/react-router';

import { requireSignedIn } from '@/session/guards';

/** Toda rota que exige login fica nesta pasta. */
export const Route = createFileRoute('/_authenticated')({ beforeLoad: requireSignedIn });
