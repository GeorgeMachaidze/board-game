import * as PIXI from "pixi.js";

type PIXIGraphics = PIXI.Graphics;
type PIXIContainer = PIXI.Container;
type PIXINamespace = typeof PIXI;

export function drawDiceDots(
  graphics: PIXIGraphics,
  value: number,
  size: number
): void {
  const dotRadius = size * 0.08;
  const center = size / 2;

  const offset = size / 4;

  const dotPositions: Record<number, { x: number; y: number }[]> = {
    1: [{ x: center, y: center }],
    2: [
      { x: center - offset, y: center - offset },
      { x: center + offset, y: center + offset },
    ],
    3: [
      { x: center - offset, y: center - offset },
      { x: center, y: center },
      { x: center + offset, y: center + offset },
    ],
    4: [
      { x: center - offset, y: center - offset },
      { x: center + offset, y: center - offset },
      { x: center - offset, y: center + offset },
      { x: center + offset, y: center + offset },
    ],
    5: [
      // All four corners and the center
      { x: center - offset, y: center - offset },
      { x: center + offset, y: center - offset },
      { x: center, y: center },
      { x: center - offset, y: center + offset },
      { x: center + offset, y: center + offset },
    ],
    6: [
      { x: center - offset, y: center - offset },
      { x: center + offset, y: center - offset },
      { x: center - offset, y: center },
      { x: center + offset, y: center },
      { x: center - offset, y: center + offset },
      { x: center + offset, y: center + offset },
    ],
  };

  if (dotPositions[value]) {
    graphics.beginFill(0x000000);
    dotPositions[value].forEach((p) => {
      graphics.drawCircle(p.x, p.y, dotRadius);
    });
    graphics.endFill();
  }
}

export function drawDiceFace(
  value: number,
  container: PIXIContainer,
  PIXI: PIXINamespace,
  x: number,
  size: number
): void {
  const die = new PIXI.Graphics();

  die.beginFill(0xffffff);
  die.drawRoundedRect(0, 0, size, size, size * 0.1);
  die.endFill();

  drawDiceDots(die, value, size);

  die.x = x;
  die.y = 0;
  container.addChild(die);
}
