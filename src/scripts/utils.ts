export function loadImages(images: string[], onProgress: (value: number) => void): Promise<void[]> {
  let loadedImages = 0;

  return Promise.all(
    images.map((imagePath) => {
      return new Promise<void>((resolve, reject) => {
        const imageElement = new Image();

        imageElement.addEventListener("load", () => {
          onProgress((++loadedImages * 100) / images.length);
          resolve();
        });
        imageElement.addEventListener("error", reject);
        imageElement.src = imagePath;
      });
    }),
  );
}

export function horizontalMove(
  element: HTMLElement,
  direction: "left" | "right",
  duration: number,
  delay: number,
): void {
  repeat(
    async () => {
      const elementWidth = element.clientWidth;
      const leftBound = -elementWidth + "px";
      const rightBound = `calc( 100% + ${elementWidth}px )`;

      element.style.width = element.clientWidth + "px";

      // An empty string clears an inline style; assigning null did the same in browsers.
      await requestAnimationFramePromise(() => {
        element.style.transition = "";
      });

      await requestAnimationFramePromise(() => {
        element.style.left = direction === "right" ? leftBound : rightBound;
      });

      await wait(delay);

      await requestAnimationFramePromise(() => {
        element.style.transition = `left ${duration}s linear ${delay}s`;
      });

      await requestAnimationFramePromise(() => {
        element.style.left = direction === "right" ? rightBound : leftBound;
      });
    },
    () => duration + delay,
  );
}

export function blink(element: HTMLElement, getBlinkingDuration: () => number, getRepeatDelay: () => number): void {
  repeat(async () => {
    element.classList.add("blink");
    await wait(getBlinkingDuration());
    element.classList.remove("blink");
  }, getRepeatDelay);
}

export function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function wait(time: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, time * 1000));
}

export function repeat(callback: () => unknown, getRepeatDelay: () => number, howMany = Infinity): void {
  let repeatCounter = 0;

  callback();

  if (howMany !== Infinity) {
    repeatCounter++;

    if (repeatCounter > howMany) {
      return;
    }
  }

  setTimeout(() => {
    repeat(callback, getRepeatDelay);
  }, getRepeatDelay() * 1000);
}

export function requestAnimationFramePromise(cb: () => void): Promise<void> {
  return new Promise((resolve) =>
    requestAnimationFrame(() => {
      cb();
      resolve();
    }),
  );
}
