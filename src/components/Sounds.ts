// @ts-expect-error: no type declarations for howler
import { Howl, Howler } from "howler";

let diceSound: Howl | null = null;
let stepSound: Howl | null = null;
let bonusSound: Howl | null = null;
let audioReady = false;

const initAudio = () => {
  if (audioReady) return;

  const handleUserGesture = async () => {
    if (Howler.ctx && Howler.ctx.state === "suspended") {
      await Howler.ctx.resume();
    }
    audioReady = true;
    window.removeEventListener("click", handleUserGesture);
    window.removeEventListener("touchstart", handleUserGesture);
  };

  window.addEventListener("click", handleUserGesture, { once: true });
  window.addEventListener("touchstart", handleUserGesture, { once: true });
};

export const playRollSound = () => {
  initAudio();

  if (!diceSound) {
    diceSound = new Howl({
      src: ["sounds/dice.mp3", "sounds/dice_roll.wav"],
      volume: 0.8,
    });
  }

  diceSound.play();
};

export const playStepSound = () => {
  initAudio();

  if (!stepSound) {
    stepSound = new Howl({
      src: ["sounds/step.mp3"],
      volume: 2,
    });
  }

  stepSound.play();
};

export const playBonusSound = () => {
  initAudio();

  if (!bonusSound) {
    bonusSound = new Howl({
      src: ["sounds/bonus.mp3"],
      volume: 2,
    });
  }

  bonusSound.play();
};
