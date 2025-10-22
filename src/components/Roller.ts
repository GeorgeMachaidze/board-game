import { useCallback } from "react";
import showMessage from "./Message";
import { playRollSound } from "./Sounds";
import { drawDiceFace } from "./Dice";
import { MovePlayer } from "./Player";
import type { IGameService } from "../services/mockServices";
import { Application } from "pixi.js";
import * as PIXI from "pixi.js";

export interface PIXIControls {
  PIXI: typeof PIXI;
  app: Application;
  diceContainer: PIXI.Container;
  playerContainer: PIXI.Container;
  messageContainer: PIXI.Container;
  tileGraphics: PIXI.Graphics[];
  INITIAL_PRIZES: number[];
  bonusMultiplierActive: boolean;
  initialText?: PIXI.Text | null;
}

interface RollHandlerProps {
  WIN: typeof window;
  GameService: IGameService;
  PIXIControlsRef:
    | React.RefObject<PIXIControls | null>
    | React.MutableRefObject<PIXIControls | null>;
  freeRollsRef: React.MutableRefObject<number>;
  isRolling: boolean;
  isPixiLoaded: boolean;
  effectiveRollCost: number;
  playerIndex: number;
  currentPrizeMultiplier: number;
  setRoll1: React.Dispatch<React.SetStateAction<number>>;
  setRoll2: React.Dispatch<React.SetStateAction<number>>;
  setPlayerBalance: React.Dispatch<React.SetStateAction<number>>;
  setFreeRollsRemaining: React.Dispatch<React.SetStateAction<number>>;
  setBonusMultiplierActive: React.Dispatch<React.SetStateAction<boolean>>;
  setIsRolling: React.Dispatch<React.SetStateAction<boolean>>;
  setPlayerIndex: React.Dispatch<React.SetStateAction<number>>;
}

export const useHandleRoll = ({
  WIN,
  GameService,
  PIXIControlsRef,
  freeRollsRef,
  isRolling,
  isPixiLoaded,
  effectiveRollCost,
  playerIndex,
  currentPrizeMultiplier,
  setRoll1,
  setRoll2,
  setPlayerBalance,
  setFreeRollsRemaining,
  setBonusMultiplierActive,
  setPlayerIndex,
  setIsRolling,
}: RollHandlerProps) => {
  const handleRoll = useCallback(() => {
    const GSAP_INSTANCE = WIN.gsap;
    if (isRolling || !isPixiLoaded || !GSAP_INSTANCE) return;

    const controls = PIXIControlsRef.current;
    if (!controls) {
      console.error("PIXI controls not ready.");
      return;
    }

    const { PIXI, diceContainer, initialText, playerContainer } = controls;
    const currentFreeRolls = freeRollsRef.current;
    const isFreeRoll = currentFreeRolls > 0;

    setIsRolling(true);

    const costForBet = isFreeRoll ? 0 : effectiveRollCost;

    if (isFreeRoll) {
      setFreeRollsRemaining((prev) => prev - 1);
      showMessage(
        controls,
        `FREE ROLL! (${currentFreeRolls - 1} left)`,
        0x00ffff
      );
    } else {
      showMessage(
        controls,
        `PLACING BET $${costForBet.toFixed(2)}...`,
        0xffd700
      );
    }

    (async () => {
      try {
        await GameService.placeBet(costForBet);
        if (!isFreeRoll) {
          setPlayerBalance((prev) => prev - costForBet);
        }
        playRollSound();

        if (!isFreeRoll) {
          showMessage(controls, `COST $${costForBet.toFixed(2)}`, 0x00ff00);
        }

        setRoll1(0);
        setRoll2(0);

        if (initialText) initialText.visible = false;
        diceContainer.removeChildren();

        const dieSize = 60;
        const padding = 10;
        const totalWidth = 2 * dieSize + padding;
        const startX = -totalWidth / 2;

        let frameCount = 0;
        const totalFrames = 30;

        GSAP_INSTANCE.killTweensOf(diceContainer);
        GSAP_INSTANCE.timeline({
          onComplete: () => {
            GSAP_INSTANCE.set(diceContainer.scale, { x: 1, y: 1 });
            GSAP_INSTANCE.set(diceContainer, { rotation: 0 });
          },
        })
          .to(diceContainer.scale, {
            x: 1.2,
            y: 1.2,
            rotation: 0.5 + Math.random() * 1.5,
            duration: 0.2,
            ease: "power1.out",
          })
          .to(diceContainer.scale, {
            x: 1,
            y: 1,
            rotation: 0,
            duration: 0.2,
            ease: "power1.out",
          });

        GSAP_INSTANCE.killTweensOf(playerContainer);
        GSAP_INSTANCE.to(playerContainer.scale, {
          x: 1.2,
          y: 1.2,
          duration: 0.15,
          repeat: totalFrames / 2,
          yoyo: true,
          ease: "power1.inOut",
        });

        const rollAnimation = () => {
          if (frameCount >= totalFrames) {
            PIXI.Ticker.shared.remove(rollAnimation);

            const finalRoll1 = Math.floor(Math.random() * 6) + 1;
            const finalRoll2 = Math.floor(Math.random() * 6) + 1;
            const totalRoll = finalRoll1 + finalRoll2;

            setRoll1(finalRoll1);
            setRoll2(finalRoll2);

            diceContainer.removeChildren();
            drawDiceFace(finalRoll1, diceContainer, PIXI, startX, dieSize);
            drawDiceFace(
              finalRoll2,
              diceContainer,
              PIXI,
              startX + dieSize + padding,
              dieSize
            );

            MovePlayer(
              totalRoll,
              controls,
              WIN,
              playerIndex,
              currentPrizeMultiplier,
              setPlayerIndex,
              setPlayerBalance,
              setFreeRollsRemaining,
              setBonusMultiplierActive,
              setIsRolling
            );

            return;
          }

          diceContainer.removeChildren();
          const tempRoll1 = Math.floor(Math.random() * 6) + 1;
          const tempRoll2 = Math.floor(Math.random() * 6) + 1;

          drawDiceFace(tempRoll1, diceContainer, PIXI, startX, dieSize);
          drawDiceFace(
            tempRoll2,
            diceContainer,
            PIXI,
            startX + dieSize + padding,
            dieSize
          );

          frameCount++;
        };

        PIXI.Ticker.shared.add(rollAnimation);
      } catch (error) {
        console.error("Bet placement failed:", error);
        showMessage(
          controls,
          "BET FAILED! please use mock services.",
          0xff0000
        );
        if (isFreeRoll) setFreeRollsRemaining((prev) => prev + 1);
        setIsRolling(false);
      }
    })();
  }, [
    WIN,
    GameService,
    PIXIControlsRef,
    freeRollsRef,
    isRolling,
    isPixiLoaded,
    effectiveRollCost,
    playerIndex,
    currentPrizeMultiplier,
  ]);

  return handleRoll;
};
