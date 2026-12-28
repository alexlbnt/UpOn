export interface Session {
  isSignedIn: boolean;
  /** Tem algum vínculo ativo com um estabelecimento (ADR-007). */
  hasMerchantAccess: boolean;
}

const VISITOR: Session = { isSignedIn: false, hasMerchantAccess: false };

/**
 * STUB: sempre visitante. Login, refresh token e `/me` entram na S1. Para ver as outras rotas em
 * dev, mude o retorno. Só decide o que aparece: quem autoriza é a API.
 */
export function useSession(): Session {
  return VISITOR;
}
