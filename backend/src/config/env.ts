export type Env = {
  DATABASE_URL: string;
  PORT: number;
};

export const env: Env = {
  DATABASE_URL: process.env.DATABASE_URL ?? '',
  PORT: Number(process.env.PORT ?? 3001),
};
