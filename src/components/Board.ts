import type * as PIXI from "pixi.js";
import drawBonusTileContent from "./BonusContent";

export interface BoardData {
  tileGraphics: PIXI.Graphics[];
  prizeLabels: PIXI.Text[];
  diceContainer: PIXI.Container;
  initialText: PIXI.Text;
  messageContainer: PIXI.Container;
  centerX: number;
  centerY: number;
}
const createStaticBoard = (
  app: PIXI.Application,
  PIXI: typeof import("pixi.js"),
  prizes: number[]
): BoardData => {
  const TILE_SIZE = 80;
  const TILE_GAP = 8;
  const size = TILE_SIZE;
  const startX = 40;
  const startY = 40;
  const numTiles = 16;
  const BONUS_TILES: number[] = [11];

  const path = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 3, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 1 },
    { x: 4, y: 2 },
    { x: 4, y: 3 },
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 },
    { x: 1, y: 4 },
    { x: 0, y: 4 },
    { x: 0, y: 3 },
    { x: 0, y: 2 },
    { x: 0, y: 1 },
  ];

  const tileGraphics: PIXI.Graphics[] = [];
  const prizeLabels: PIXI.Text[] = [];
  for (let i = 0; i < numTiles; i++) {
    const pos = path[i];
    const tile = new PIXI.Graphics();
    const isBonus = BONUS_TILES.includes(i);
    const tileColor = 0x2e8b57;
    const bonusColor = 0xffa500;
    tile.lineStyle(2, 0x111111, 0.5);
    tile.beginFill(isBonus ? bonusColor : tileColor);
    tile.drawRoundedRect(0, 0, size, size, 8);
    tile.endFill();

    tile.x = startX + pos.x * (size + TILE_GAP);
    tile.y = startY + pos.y * (size + TILE_GAP);
    app.stage.addChild(tile);
    tileGraphics.push(tile);
    if (isBonus) {
      drawBonusTileContent(tile, PIXI);
    } else {
      const prizeText = `$${prizes[i]}`;
      const label = new PIXI.Text(prizeText, {
        fill: "red",
        fontSize: 18,
        fontWeight: "900",
        align: "center",
        fontFamily: "Inter",
      });
      label.anchor.set(0.5);
      label.x = tile.x + size / 2;
      label.y = tile.y + size / 2;
      app.stage.addChild(label);
      prizeLabels.push(label);
    }
  }

  const centerX = startX + 2 * (size + TILE_GAP) + (size + TILE_GAP) / 2;
  const centerY = startY + 2 * (size + TILE_GAP) + (size + TILE_GAP) / 2;
  const diceContainer = new PIXI.Container();
  diceContainer.x = centerX;
  diceContainer.y = centerY;
  app.stage.addChild(diceContainer);
  const initialText = new PIXI.Text("ROLL DICE", {
    fontSize: 28,
    fontWeight: "bold",
    align: "center",
    fontFamily: "Inter",
    fill: "#2ee6a8",
  });
  initialText.anchor.set(0.5);
  diceContainer.addChild(initialText);

  const messageContainer = new PIXI.Container();
  messageContainer.x = centerX;
  messageContainer.y = centerY - 100;
  app.stage.addChild(messageContainer);

  return {
    tileGraphics,
    diceContainer,
    initialText,
    centerX,
    centerY,
    prizeLabels,
    messageContainer,
  };
};

export default createStaticBoard;
