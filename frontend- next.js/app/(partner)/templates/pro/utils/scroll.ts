/**
 * Smoothly scrolls the window to a target Y position with an ease-in-out curve over a given duration.
 * Provides a buttery-smooth 60/120fps camera glide without jarring jumps or artificial curtain effects.
 */
export const smoothScrollTo = (targetY: number, duration: number = 900, callback?: () => void) => {
  const startY = window.pageYOffset || document.documentElement.scrollTop;
  const distance = targetY - startY;
  let startTime: number | null = null;

  // Cubic ease-in-out: starts gently, glides smoothly in the middle, and eases gently into destination
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  const step = (currentTime: number) => {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);
    const ease = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * ease);

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      // Ensure exact arrival at destination
      window.scrollTo(0, targetY);
      if (callback) callback();
    }
  };

  window.requestAnimationFrame(step);
};
