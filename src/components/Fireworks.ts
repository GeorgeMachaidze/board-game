import { Application, Container, Graphics } from "pixi.js";

interface GsapInstance {
  to: (target: Container, vars: object) => void;
}
interface WindowWithGSAP {
  gsap: GsapInstance;
}

interface Controls {
  PIXI: {
    Graphics: typeof Graphics;
  };
  tileGraphics: Container[];
  app: Application;
}

export default function launchFireworks(
  tileIndex: number,
  controls: Controls,
  WIN: WindowWithGSAP
): void {
  const GSAP_INSTANCE = WIN.gsap;
  if (!controls || !GSAP_INSTANCE) return;

  const { PIXI, tileGraphics, app } = controls;
  const targetTile = tileGraphics[tileIndex];

  const startX = targetTile.x + targetTile.width / 2;
  const startY = targetTile.y + targetTile.height / 2;

  const colors = [0xff0000, 0xffff00, 0x00ff00, 0x00ffff, 0xff00ff, 0xffffff];
  const numParticles = 20;
  const particleSize = 4;
  const burstRadius = 80;

  for (let i = 0; i < numParticles; i++) {
    const particle = new PIXI.Graphics();
    const color = colors[i % colors.length];

    particle.beginFill(color);
    particle.drawCircle(0, 0, particleSize);
    particle.endFill();

    particle.x = startX;
    particle.y = startY;
    particle.alpha = 1;

    app.stage.addChild(particle);

    const angle = Math.random() * 360 * (Math.PI / 180);
    const distance = Math.random() * burstRadius + 10;

    const targetX = startX + Math.cos(angle) * distance;
    const targetY = startY + Math.sin(angle) * distance;

    // This call is now fully type-safe, returning void.
    GSAP_INSTANCE.to(particle, {
      x: targetX,
      y: targetY,
      alpha: 0,
      duration: 0.6 + Math.random() * 0.4,
      ease: "power2.out",
      onComplete: () => {
        particle.destroy();
      },
    });
  }
}
