export interface Session {
  isSignedIn: boolean;
  /** Papel da plataforma, não de um estabelecimento. */
  isPlatformAdmin: boolean;
}

const VISITOR: Session = { isSignedIn: false, isPlatformAdmin: false };

/**
 * STUB: sempre visitante. Login, refresh token e `/me` entram na S1. Para ver as áreas internas em
 * dev, mude o retorno. Só decide o que aparece: quem autoriza é a API.
 */
export function getSession(): Session {
  return VISITOR;
}
