import * as PIXI from "pixi.js";
type PIXINamespace = typeof PIXI;

const drawBonusTileContent = (
  tile: PIXI.Graphics,
  PIXI: PIXINamespace
): void => {
  const TILE_SIZE = 80;
  const centerX = TILE_SIZE / 2;
  const centerY = TILE_SIZE / 2;

  const star = new PIXI.Graphics();
  star.beginFill(0xffffff);
  star.drawPolygon([
    0, -20, 5, -6, 18, -6, 8, 5, 12, 18, 0, 10, -12, 18, -8, 5, -18, -6, -5, -6,
  ]);
  star.endFill();
  star.scale.set(0.7);
  star.x = centerX;
  star.y = centerY - 10;

  tile.addChild(star);

  const bonusText = new PIXI.Text("BONUS", {
    fill: 0xffffff,
    fontSize: 12,
    fontWeight: "900",
    align: "center",
    fontFamily: "Inter",
  });
  bonusText.anchor.set(0.5);
  bonusText.x = centerX;
  bonusText.y = centerY + 25;

  tile.addChild(bonusText);
};

export default drawBonusTileContent;
