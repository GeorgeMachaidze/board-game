import type { Container, Text } from "pixi.js";

interface GsapTweenVars {
  alpha?: number;
  y?: number;
  duration?: number;
  ease?: string;
  delay?: number;
  onComplete?: () => void;
}

import type * as G from "gsap";
type GsapFactory = typeof G;

declare global {
  interface Window {
    gsap?: GsapFactory;
  }
}

interface PIXIControls {
  messageContainer: Container;
  PIXI: {
    Text: typeof Text;
  };
}

const showMessage = (
  controls: PIXIControls | null,
  text: string,
  color: number = 0xffd700
): void => {
  const GSAP_INSTANCE = window.gsap;
  if (!controls || !GSAP_INSTANCE) return;
  const { messageContainer } = controls;
  const PIXI = controls.PIXI;
  messageContainer.removeChildren();
  const message = new PIXI.Text(text, {
    fill: color,
    fontSize: 24,
    fontWeight: "900",
    align: "center",
    fontFamily: "Inter",
  });
  message.anchor.set(0.5);
  messageContainer.addChild(message);

  GSAP_INSTANCE.fromTo(
    message,
    { alpha: 0, y: -20 } as GsapTweenVars,
    {
      alpha: 1,
      y: 0,
      duration: 0.3,
      ease: "power2.out",
      delay: 0.1,
      onComplete: () => {
        GSAP_INSTANCE.to(message, {
          alpha: 0,
          y: 20,
          duration: 0.5,
          delay: 1.5,
          onComplete: () => messageContainer.removeChildren(),
        } as GsapTweenVars);
      },
    } as GsapTweenVars
  );
};

export default showMessage;
