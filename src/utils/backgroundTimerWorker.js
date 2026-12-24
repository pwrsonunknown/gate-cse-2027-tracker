// Web Worker for background timer ticking on Android Chrome / PWA (immune to tab background throttling)

export function createBackgroundTimerWorker(onTick) {
  if (typeof window === 'undefined' || !window.Worker) {
    return null;
  }

  try {
    const workerCode = `
      let intervalId = null;
      self.onmessage = function(e) {
        if (e.data === 'start') {
          if (!intervalId) {
            intervalId = setInterval(function() {
              self.postMessage('tick');
            }, 1000);
          }
        } else if (e.data === 'stop') {
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
        }
      };
    `;

    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    worker.onmessage = (e) => {
      if (e.data === 'tick' && typeof onTick === 'function') {
        onTick();
      }
    };

    return worker;
  } catch (err) {
    console.warn('Failed to initialize background Web Worker timer:', err);
    return null;
  }
}

export async function requestWakeLock() {
  if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
    try {
      const wakeLock = await navigator.wakeLock.request('screen');
      return wakeLock;
    } catch (e) {
      console.warn('Screen WakeLock disabled or denied:', e);
    }
  }
  return null;
}
