import {
  Injectable,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';

/**
 * Mantém o worker de pé enquanto não há fila: sem conexão nem timer, o Node encerraria o processo.
 * Remover quando o BullMQ entrar.
 */
@Injectable()
export class KeepAliveService implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer?: NodeJS.Timeout;

  onApplicationBootstrap(): void {
    this.timer = setInterval(() => undefined, 60_000);
  }

  onApplicationShutdown(): void {
    clearInterval(this.timer);
  }
}
