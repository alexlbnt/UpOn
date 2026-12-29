import { type ArgumentsHost, Catch, type ExceptionFilter, Logger } from '@nestjs/common';
import type { FastifyReply } from 'fastify';

import { DomainError } from '../errors/domain-error.js';
import { toProblemDetails } from '../errors/to-problem-details.js';
import { sendProblem } from '../http/send-problem.js';

/** Filtro global: toda resposta de erro sai como `application/problem+json`. */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const problem = toProblemDetails(exception);
    if (problem.status >= 500) {
      this.logger.error({ err: exception, msg: 'Erro não tratado na requisição' });
    }
    const reply = host.switchToHttp().getResponse<FastifyReply>();
    if (exception instanceof DomainError && exception.retryAfterSeconds !== undefined) {
      void reply.header('Retry-After', exception.retryAfterSeconds);
    }
    sendProblem(reply, problem);
  }
}
