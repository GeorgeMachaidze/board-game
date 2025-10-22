import React, { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { Application, Container, Graphics, Text, Ticker } from "pixi.js";
import createStaticBoard from "./Board";
import drawBonusTileContent from "./BonusContent";
import createStaticPlayer from "./Player";
import * as PixiJS from "pixi.js";
import * as PIXI from "pixi.js";
import { MockGameService } from "../services/mockServices";
import type { IGameService } from "../services/mockServices";
import { useHandleRoll } from "./Roller";

type PIXIGraphics = Graphics;
type PIXIText = Text;
type PIXIContainer = Container;
type PIXIApp = Application;
type PIXIApplicationOptions = {
  width?: number;
  height?: number;
  backgroundColor?: number;
  resolution?: number;
  autoDensity?: boolean;
};

type PIXINamespace = {
  Application: new (options?: PIXIApplicationOptions) => PIXIApp;
  Container: new () => PIXIContainer;
  Graphics: new () => PIXIGraphics;
  Text: new (text: string, style: Record<string, unknown>) => PIXIText;
  Ticker: Ticker;
};

interface PIXIControls {
  bonusMultiplierActive: boolean;
  diceContainer: PixiJS.Container;
  initialText: PixiJS.Text | null;
  PIXI: typeof PIXI;
  tileGraphics: PixiJS.Graphics[];
  playerContainer: PixiJS.Container;
  centerX: number;
  centerY: number;
  prizeLabels: PixiJS.Text[];
  messageContainer: PixiJS.Container;
  app: PixiJS.Application;
  INITIAL_PRIZES: number[];
}
declare global {
  interface Window {
    PIXI: typeof import("pixi.js");
  }
}
const WIN = window as Window & typeof globalThis;
const urlParams = new URLSearchParams(window.location.search);
const useMock = urlParams.get("mock") === "true";
const GameService: IGameService = useMock
  ? MockGameService
  : {
      async getGameState() {
        throw new Error("Real service not implemented yet.");
      },
      async placeBet() {
        throw new Error("Real service not implemented yet.");
      },
    };
const BASE_ROLL_COST = 20;
const STARTING_BALANCE = 100;
const INITIAL_PRIZES: number[] = [
  5, 10, 15, 20, 25, 30, 40, 55, 40, 30, 5, 10, 5, 10, 25, 30,
];
const BONUS_TILES: number[] = [11];
const BONUS_MULTIPLIER = 2;
const TILE_SIZE = 80;
const NEON_GREEN = "#2ee6a8";
const DARK_GREEN = "#1d7042";
const TEXT_LIGHT = "#fff9c4";

const MainDiv = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  padding: 20px;
  background-color: #0d1a15;
  min-height: 100vh;
  box-sizing: border-box;
  font-family: "Arial", sans-serif;
`;

const ControlPanel = styled.div`
  width: 100%;
  max-width: 500px;
  padding: 20px;
  background: #002e21;
  border-radius: 16px 16px 16px 16px;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Title = styled.h1`
  color: ${NEON_GREEN};
  font-size: 1.5em;
  margin: 10px 0;
  text-align: center;
  text-shadow: 0 0 5px ${NEON_GREEN};
`;

const BalanceContainer = styled.div`
  display: flex;
  justify-content: space-between;
  background: ${DARK_GREEN};
  border-radius: 8px;
  padding: 10px 15px;
  border: 1px solid ${NEON_GREEN};
`;

const BalanceItem = styled.div`
  text-align: center;

  p:first-child {
    font-size: 0.8em;
    color: ${TEXT_LIGHT};
    margin-bottom: 5px;
  }

  p:last-child {
    font-size: 1.5em;
    font-weight: bold;
    color: ${NEON_GREEN};
    text-shadow: 0 0 4px ${NEON_GREEN};
  }
`;

const RollButton = styled.button<{ $isRolling: boolean; $canRoll: boolean }>`
  padding: 15px;
  font-size: 1.2em;
  font-weight: bold;
  cursor: pointer;
  border: 3px solid ${NEON_GREEN};
  border-radius: 10px;
  background: ${DARK_GREEN};
  color: ${NEON_GREEN};
  transition: all 0.2s ease-in-out;
  text-shadow: 0 0 3px ${NEON_GREEN};
  box-shadow: 0 0 10px ${NEON_GREEN} inset, 0 0 10px ${NEON_GREEN};

  &:hover:not(:disabled) {
    background: ${NEON_GREEN};
    color: ${DARK_GREEN};
    transform: translateY(-2px);
    box-shadow: 0 0 15px ${NEON_GREEN};
  }

  &:disabled {
    cursor: not-allowed;
    border-color: #666;
    color: #666;
    background: #333;
    box-shadow: none;
    text-shadow: none;
  }

  ${(props) =>
    props.$isRolling &&
    css`
      animation: pulse 1s infinite alternate;
      @keyframes pulse {
        from {
          opacity: 1;
        }
        to {
          opacity: 0.7;
        }
      }
    `}

  ${(props) =>
    props.$canRoll &&
    !props.$isRolling &&
    css`
      background: #00ffff;
      color: #002e21;
      border-color: #00ffff;
    `}
`;

const MultiplierGroup = styled.div`
  background: #111;
  padding: 15px;
  border-radius: 8px;
`;

const MultiplierHeader = styled.h3`
  color: ${TEXT_LIGHT};
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 1.1em;
`;

const MultiplierButtons = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
`;

const MultiplierP = styled.p`
  text-align: center;
  font-size: 0.9em;
  color: ${TEXT_LIGHT};
  margin-top: 15px;

  strong {
    color: ${NEON_GREEN};
    text-shadow: 0 0 3px ${NEON_GREEN};
  }
`;

const MultiplierButtonStyle = styled.button<{ $isActive: boolean }>`
  flex: 1;
  padding: 10px 5px;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  background: #444;
  color: #fff;
  border: 1px solid #666;

  ${(props) =>
    props.$isActive &&
    css`
      background: ${NEON_GREEN};
      color: ${DARK_GREEN};
      border-color: ${NEON_GREEN};
      box-shadow: 0 0 8px ${NEON_GREEN};
      transform: scale(1.05);
    `}

  &:hover:not(:disabled) {
    border-color: ${NEON_GREEN};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

interface MultiplierButtonProps {
  multiplier: number;
  currentMultiplier: number;
  onClick: (m: number) => void;
  disabled: boolean;
}
const MultiplierButton: React.FC<MultiplierButtonProps> = ({
  multiplier,
  currentMultiplier,
  onClick,
  disabled,
}) => (
  <MultiplierButtonStyle
    onClick={() => onClick(multiplier)}
    disabled={disabled}
    $isActive={currentMultiplier === multiplier}
  >
    x{multiplier}
  </MultiplierButtonStyle>
);

const BoardGame: React.FC = () => {
  const pixiContainerRef = useRef<HTMLDivElement>(null);
  const PIXIControlsRef = useRef<PIXIControls | null>(null);
  const [isPixiLoaded, setIsPixiLoaded] = useState<boolean>(false);
  const [, setRoll1] = useState<number>(0);
  const [, setRoll2] = useState<number>(0);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [playerBalance, setPlayerBalance] = useState<number>(STARTING_BALANCE);
  const [baseBetMultiplier, setBaseBetMultiplier] = useState<number>(1);
  const [bonusMultiplierActive, setBonusMultiplierActive] =
    useState<boolean>(false);
  const [freeRollsRemaining, setFreeRollsRemaining] = useState<number>(0);
  const [playerIndex, setPlayerIndex] = useState<number>(0);
  const effectiveRollCost = BASE_ROLL_COST * baseBetMultiplier;
  const currentPrizeMultiplier = bonusMultiplierActive
    ? baseBetMultiplier * BONUS_MULTIPLIER
    : baseBetMultiplier;
  const freeRollsRef = useRef<number>(0);
  useEffect(() => {
    freeRollsRef.current = freeRollsRemaining;

    if (freeRollsRemaining > 0 && !bonusMultiplierActive) {
      setBonusMultiplierActive(true);
    }

    if (!isRolling && freeRollsRemaining <= 0 && bonusMultiplierActive) {
      setBonusMultiplierActive(false);
    }
  }, [
    freeRollsRemaining,
    isRolling,
    bonusMultiplierActive,
    setBonusMultiplierActive,
  ]);
  const handleRoll = useHandleRoll({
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
  });
  /**
   * @param {number} multiplier -
   */
  const updatePrizesDisplay = (multiplier: number): void => {
    const controls = PIXIControlsRef.current;
    if (!controls || !controls.prizeLabels || !controls.app) return;
    const baseTileColor = "4A9782";
    const bonusActiveTileColor = 0x2ee6a8;
    const bonusColor = "722323";

    const backgroundColor = bonusMultiplierActive ? "2ee6a8" : "004030";
    const prizeTextColor = bonusMultiplierActive ? "722323" : "DCD0A8";

    controls.app.renderer.background.color = backgroundColor;

    let nonBonusTileIndex = 0;
    controls.tileGraphics.forEach((tile, index) => {
      const isBonusTile = BONUS_TILES.includes(index);

      if (!isBonusTile) {
        const newColor = bonusMultiplierActive
          ? bonusActiveTileColor
          : baseTileColor;

        tile.clear();
        tile.lineStyle(2, 0x111111, 0.5);
        tile.beginFill(newColor);
        tile.drawRoundedRect(0, 0, TILE_SIZE, TILE_SIZE, 20);
        tile.endFill();

        const label = controls.prizeLabels[nonBonusTileIndex];
        const newPrize = INITIAL_PRIZES[index] * multiplier;
        label.text = `$${newPrize}`;
        label.style.fill = prizeTextColor;

        nonBonusTileIndex++;
      } else {
        tile.clear();
        tile.lineStyle(2, 0x111111, 0.5);
        tile.beginFill(bonusColor);
        tile.drawRoundedRect(0, 0, TILE_SIZE, TILE_SIZE, 20);
        tile.endFill();
        drawBonusTileContent(tile, controls.PIXI);
      }
    });
  };

  useEffect(() => {
    if (isPixiLoaded) {
      updatePrizesDisplay(currentPrizeMultiplier);
    }
  }, [
    baseBetMultiplier,
    bonusMultiplierActive,
    isPixiLoaded,
    currentPrizeMultiplier,
  ]);

  useEffect(() => {
    let app: PIXIApp | null = null;
    let pixiScriptEl: HTMLScriptElement | null = null;
    let gsapScriptEl: HTMLScriptElement | null = null;
    let pixiLoaded: boolean = !!WIN.PIXI && !!WIN.PIXI.Application;
    let gsapLoaded: boolean = !!WIN.gsap;

    // --- Core Setup Function ---
    const setupPixi = (LoadedPIXI: PIXINamespace) => {
      // Destruction logic
      if (app) {
        app.destroy(true, { children: true, texture: true });
      }

      app = new LoadedPIXI.Application({
        width: 500,
        height: 500,
        backgroundColor: 0x1d7042,
        resolution: WIN.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (!pixiContainerRef.current) return;
      pixiContainerRef.current.appendChild(app.view as HTMLCanvasElement);

      const boardControls = createStaticBoard(
        app,
        LoadedPIXI as unknown as typeof import("pixi.js"),
        INITIAL_PRIZES
      );
      const playerContainer = createStaticPlayer(
        app,
        LoadedPIXI as unknown as typeof import("pixi.js"),
        boardControls.tileGraphics
      );
      if (!window.PIXI) {
        window.PIXI = PIXI;
      }
      if (!playerContainer) return;

      PIXIControlsRef.current = {
        ...boardControls,
        PIXI: window.PIXI,
        playerContainer,
        app: app,
        bonusMultiplierActive: false, // <-- ADD THIS
        INITIAL_PRIZES: INITIAL_PRIZES,
      };

      updatePrizesDisplay(currentPrizeMultiplier);

      const handleResize = () => {
        if (pixiContainerRef.current) {
          const container = pixiContainerRef.current;
          const screenWidth = container.clientWidth;
          const screenHeight = container.clientHeight;
          const size = Math.min(screenWidth, screenHeight, 500);

          app!.view.style.width = `${size}px`;
          app!.view.style.height = `${size}px`;
        }
      };

      handleResize();
      WIN.addEventListener("resize", handleResize);

      setIsPixiLoaded(true);

      // Return cleanup function
      return () => {
        WIN.removeEventListener("resize", handleResize);
        if (app) {
          app.destroy(true, {
            children: true,
            texture: true,
          });
        }
      };
    };

    let cleanupPixi = () => {};

    const attemptSetup = () => {
      pixiLoaded = !!WIN.PIXI && !!WIN.PIXI.Application;
      gsapLoaded = !!WIN.gsap;

      if (pixiLoaded && gsapLoaded) {
        cleanupPixi =
          setupPixi(WIN.PIXI as unknown as PIXINamespace) || (() => {});
      }
    };

    if (!pixiLoaded) {
      pixiScriptEl = document.createElement("script");
      pixiScriptEl.src =
        "https://cdnjs.cloudflare.com/ajax/libs/pixi.js/7.2.4/pixi.min.js";
      pixiScriptEl.onload = attemptSetup;
      document.head.appendChild(pixiScriptEl);
    }

    if (!gsapLoaded) {
      gsapScriptEl = document.createElement("script");
      gsapScriptEl.src =
        "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
      gsapScriptEl.onload = attemptSetup;
      document.head.appendChild(gsapScriptEl);
    }

    if (pixiLoaded && gsapLoaded) {
      attemptSetup();
    }

    return () => {
      if (pixiScriptEl && pixiScriptEl.parentNode) {
        pixiScriptEl.parentNode.removeChild(pixiScriptEl);
      }
      if (gsapScriptEl && gsapScriptEl.parentNode) {
        gsapScriptEl.parentNode.removeChild(gsapScriptEl);
      }
      cleanupPixi();
    };
  }, []);

  useEffect(() => {
    if (!isRolling && freeRollsRemaining > 0) {
      const timeoutId = setTimeout(() => {
        handleRoll();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [isRolling, freeRollsRemaining, handleRoll]);

  /**
   * @param {number} multiplier
   */
  const setBaseMultiplier = (multiplier: number) => {
    if (!isRolling) {
      setBaseBetMultiplier(multiplier);
    }
  };

  const isAffordable = playerBalance >= effectiveRollCost;
  const canRoll = freeRollsRemaining > 0 || isAffordable;

  return (
    <MainDiv>
      <Title>Board Game Dice Roller</Title>
      <div
        ref={pixiContainerRef}
        style={{
          opacity: isPixiLoaded ? 1 : 0.5,
          transition: "opacity 0.5s",
          borderRadius: "20px",
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
          maxWidth: "500px",
          width: "100%",
        }}
      >
        {!isPixiLoaded && <div>Loading Game Board...</div>}
      </div>

      <ControlPanel>
        {/* Balance and Roll Cost Display */}
        <BalanceContainer>
          <BalanceItem>
            <p>Player Balance</p>
            <p>${playerBalance.toFixed(2)}</p>
          </BalanceItem>
          <BalanceItem>
            <p>Roll Cost</p>
            <p>${effectiveRollCost.toFixed(2)}</p>
          </BalanceItem>
        </BalanceContainer>

        <RollButton
          onClick={handleRoll}
          disabled={isRolling || !isPixiLoaded || !WIN.gsap || !canRoll}
          $isRolling={isRolling} // Pass state as prop for styled-components
          $canRoll={freeRollsRemaining > 0} // Use prop to style free roll
        >
          {isRolling
            ? "ROLLING..."
            : freeRollsRemaining > 0
            ? `FREE ROLL (${freeRollsRemaining})`
            : "ROLL DICE"}
        </RollButton>

        <MultiplierGroup>
          <MultiplierHeader>Base Prize Multiplier</MultiplierHeader>
          <MultiplierButtons>
            <MultiplierButton
              multiplier={1}
              currentMultiplier={baseBetMultiplier}
              onClick={setBaseMultiplier}
              disabled={isRolling}
            />
            <MultiplierButton
              multiplier={2}
              currentMultiplier={baseBetMultiplier}
              onClick={setBaseMultiplier}
              disabled={isRolling}
            />
            <MultiplierButton
              multiplier={4}
              currentMultiplier={baseBetMultiplier}
              onClick={setBaseMultiplier}
              disabled={isRolling}
            />
          </MultiplierButtons>
          <MultiplierP>
            Effective Prize Multiplier:{" "}
            <strong>x{currentPrizeMultiplier}</strong>
            {bonusMultiplierActive ? " (BONUS 2x Active)" : ""}
          </MultiplierP>
        </MultiplierGroup>
      </ControlPanel>
    </MainDiv>
  );
};

export default BoardGame;
