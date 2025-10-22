import launchFireworks from "./Fireworks";
import showMessage from "./Message";
import * as PIXI from "pixi.js";
import { playBonusSound, playStepSound } from "./Sounds";

interface AppInstance {
  stage: PIXI.Container;
}
interface MinimalGSAP {
  killTweensOf: (target: PIXI.Container | object) => void;
  timeline: (vars?: object) => GSAPTimeline;
  to: (
    target: PIXI.Container | object,
    vars: object,
    position?: string | number
  ) => GSAPTween;
}

interface WIN_Type {
  gsap: MinimalGSAP;
}
interface Controls {
  playerContainer: PIXI.Container;
  tileGraphics: PIXI.Graphics[];
  INITIAL_PRIZES: number[];
  bonusMultiplierActive: boolean;
  PIXI: typeof import("pixi.js");
  app: AppInstance;
}

interface LaunchFireworks {
  (finalIndex: number, controls: Controls, WIN: WIN_Type): void;
}
interface ShowMessage {
  (controls: Controls, message: string, color: number): void;
}
const launchFireworksFn = launchFireworks as unknown as LaunchFireworks;
const showMessageFn = showMessage as unknown as ShowMessage;

export default function CreateStaticPlayer(
  app: AppInstance,
  PIXI: typeof import("pixi.js"),
  tileGraphics: PIXI.Graphics[]
): PIXI.Container | null {
  if (tileGraphics.length === 0) return null;

  const X_OFFSET = -25;
  const characterContainer = new PIXI.Container();
  characterContainer.pivot.set(0, 0);

  const shadow = new PIXI.Graphics();
  shadow.beginFill(0x000000, 0.2);
  shadow.drawEllipse(0, 20, 10, 3);
  shadow.endFill();
  characterContainer.addChild(shadow);

  const bodyHeight = 30;
  const bodyWidth = 18;
  const bodyRadius = 8;
  const bodyColor = 0x3498db;

  const body = new PIXI.Graphics();
  body.beginFill(bodyColor);
  body.drawRoundedRect(
    -bodyWidth / 2,
    -bodyHeight / 2,
    bodyWidth,
    bodyHeight,
    bodyRadius
  );
  body.endFill();
  body.y = 5;

  const belt = new PIXI.Graphics();
  belt.beginFill(0x2c3e50);
  belt.drawRect(-bodyWidth / 2, -5, bodyWidth, 6);
  belt.endFill();
  belt.y = 5;

  const headRadius = 10;
  const head = new PIXI.Graphics();
  head.beginFill(0xf1c40f);
  head.drawCircle(0, 0, headRadius);
  head.endFill();
  head.y = -20;

  characterContainer.addChild(body, belt, head);

  const startTile = tileGraphics[0];
  characterContainer.x = startTile.x + 40 + X_OFFSET;
  characterContainer.y = startTile.y + 40 - 5;

  app.stage.addChild(characterContainer);
  return characterContainer;
}

export function MovePlayer(
  targetRoll: number,
  controls: Controls | null | undefined,
  WIN: WIN_Type,
  currentPlayerIndex: number,

  currentPrizeMultiplier: number,
  setPlayerIndex: (val: number) => void,
  setPlayerBalance: (val: (prev: number) => number) => void,
  setFreeRollsRemaining: (val: (prev: number) => number) => void,
  setBonusMultiplierActive: (val: boolean) => void,
  setIsRolling: (val: boolean) => void
): void {
  const GSAP_INSTANCE = WIN.gsap;
  if (!controls || !GSAP_INSTANCE) {
    console.warn("PIXI/GSAP not loaded. Skipping animation.");
    const totalTiles = controls?.tileGraphics?.length || 16;
    const normalizedIndex = (currentPlayerIndex + targetRoll) % totalTiles;
    setPlayerIndex(normalizedIndex);
    setIsRolling(false);
    return;
  }

  const { playerContainer, tileGraphics, INITIAL_PRIZES } = controls;
  const prizes = INITIAL_PRIZES || [];
  const totalTiles = tileGraphics.length;
  const BONUS_TILES = [11];
  const BONUS_FREE_ROLLS = 3;

  const X_OFFSET = -25;
  const JUMP_AMOUNT = 2;

  // Compute steps to move
  const steps: number[] = [];
  for (let i = 1; i <= targetRoll; i++) {
    steps.push((currentPlayerIndex + i) % totalTiles);
  }
  if (steps.length === 0) {
    setIsRolling(false);
    return;
  }

  GSAP_INSTANCE.killTweensOf(playerContainer);
  const tl = GSAP_INSTANCE.timeline({
    onComplete: () => {
      const finalIndex = steps[steps.length - 1];
      const isBonusLanding = BONUS_TILES.includes(finalIndex);
      const finalTile = tileGraphics[finalIndex];

      setPlayerIndex(finalIndex);

      GSAP_INSTANCE.to(playerContainer, {
        rotation: 0,
        x: finalTile.x + 40 + X_OFFSET,
        y: finalTile.y + 40 - 5,
        duration: 0.2,
        ease: "back.out(1.7)",
      });

      if (isBonusLanding) {
        setFreeRollsRemaining((prev) => prev + BONUS_FREE_ROLLS);
        setBonusMultiplierActive(true);
        playBonusSound();
        launchFireworksFn(finalIndex, controls, WIN);
        showMessageFn(
          controls,
          `BONUS! +${BONUS_FREE_ROLLS} Rolls & 2x Prizes!`,
          0xffa500
        );
      } else {
        const winningPrizeBase = prizes[finalIndex] || 0;
        const winnings = winningPrizeBase * currentPrizeMultiplier;

        if (winnings > 0) {
          setPlayerBalance((prev) => prev + winnings);
          launchFireworksFn(finalIndex, controls, WIN);
          showMessageFn(controls, `WON $${winnings.toFixed(2)}!`, 0x00ff00);
        } else {
          showMessageFn(
            controls,
            `Landed on Tile ${finalIndex + 1}. No prize.`,
            0x808080
          );
        }
      }
      if (controls.bonusMultiplierActive) setBonusMultiplierActive(false);
      setIsRolling(false);
    },
  });

  // Animate steps and sync step sound
  steps.forEach((tileIndex) => {
    const targetTile = tileGraphics[tileIndex];
    const targetX = targetTile.x + 40 + X_OFFSET;
    const targetY = targetTile.y + 40 - 5;
    const stepDuration = 0.35;

    // FIX: Place the sound call FIRST to ensure it is the leading item in this step's segment.
    tl.call(
      () => {
        playStepSound();
      },
      undefined,
      // Start this sound immediately after the previous step's animation ends.
      "+=0"
    );

    // Add the movement tweens. The first one starts concurrently with the sound call ("<").
    tl.to(
      playerContainer,
      { x: targetX, y: targetY, duration: stepDuration, ease: "power5.inOut" },
      // Start concurrently with the sound call.
      "<"
    )
      .to(
        playerContainer,
        {
          y: targetY - JUMP_AMOUNT,
          duration: stepDuration * 0.3,
          ease: "power5.inOut",
        },
        "<0"
      )
      .to(
        playerContainer,
        { y: targetY, duration: stepDuration * 0.3, ease: "power5.inOut" },
        `<${stepDuration * 0.3}`
      )
      .to(
        playerContainer.scale,
        { x: 1.1, y: 0.9, duration: stepDuration * 0.06, ease: "power2.out" },
        "<"
      )
      .to(
        playerContainer.scale,
        {
          x: 1.0,
          y: 1.0,
          duration: stepDuration * 0.06,
          ease: "elastic.out(1,0.5)",
        },
        `<${stepDuration * 0.4}`
      );
  });
}
