import { Engine } from './engine/Engine';
import { HUD } from './ui/HUD';

async function bootstrap(): Promise<void> {
  const engine = new Engine();
  await engine.init();

  const hud = new HUD();
  hud.mount();

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      hud.unmount();
      engine.dispose();
    });
  }
}

bootstrap().catch(console.error);
