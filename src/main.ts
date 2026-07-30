import { Engine } from './engine/Engine';

async function bootstrap(): Promise<void> {
  const engine = new Engine();
  await engine.init();

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      engine.dispose();
    });
  }
}

bootstrap().catch(console.error);
