import { type BeforeApplicationShutdown, Injectable, Logger } from '@nestjs/common';

/**
 * Trabalho que continua depois da resposta HTTP, como o envio de e-mail. Vive só na memória: se o
 * processo cair, a tarefa se perde. O que não pode se perder deve ir para uma fila (BullMQ).
 */
@Injectable()
export class BackgroundTasks implements BeforeApplicationShutdown {
  private readonly logger = new Logger(BackgroundTasks.name);
  private readonly pending = new Set<Promise<void>>();

  /** `name` aparece no log de falha: não inclua dado pessoal. */
  run(name: string, task: () => Promise<void>): void {
    const promise = Promise.resolve()
      .then(task)
      .catch((err: unknown) => this.logger.error({ err, task: name, msg: 'Tarefa falhou' }))
      .finally(() => this.pending.delete(promise));
    this.pending.add(promise);
  }

  /** Espera o que está em andamento. */
  async drain(): Promise<void> {
    while (this.pending.size > 0) await Promise.all(this.pending);
  }

  beforeApplicationShutdown(): Promise<void> {
    return this.drain();
  }
}
