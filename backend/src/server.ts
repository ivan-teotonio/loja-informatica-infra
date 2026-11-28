import { app } from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`API ouvindo na porta ${env.PORT}`);
});
