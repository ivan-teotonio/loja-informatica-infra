import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

export class DomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'DomainError';
    this.status = status;
  }
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  if (error instanceof DomainError) {
    response.status(error.status).json({ message: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      response.status(404).json({ message: 'Registro não encontrado' });
      return;
    }

    if (error.code === 'P2002') {
      response.status(409).json({ message: 'Registro duplicado' });
      return;
    }
  }

  console.error(error);
  response.status(500).json({ message: 'Erro interno do servidor' });
}
