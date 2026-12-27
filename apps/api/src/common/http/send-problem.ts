import type { ProblemDetails } from '@upon/contracts';
import type { FastifyReply } from 'fastify';

export function sendProblem(reply: FastifyReply, problem: ProblemDetails): void {
  void reply
    .status(problem.status)
    .type('application/problem+json; charset=utf-8')
    // Já serializado: assim o corpo não passa pelo schema de resposta da rota.
    .send(JSON.stringify(problem));
}
