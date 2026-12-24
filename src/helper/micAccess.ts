// Finds out why the microphone cannot be used, so the visitor can be told what to do.
// Nothing here is logged, saved or sent.

export type MicProblem = 'blocked' | 'ask' | 'waiting' | 'none' | 'busy' | 'page' | 'stopped';
export type MicSteps = 'iphone' | 'iphoneApp' | 'android' | 'desktop' | 'mac';

export const DEMO_ADDRESS = 'virufy.org/demo';

// Nobody answers a browser question faster than this, so a quicker refusal means no question was shown.
const NO_QUESTION_MS = 700;

const isAppleMobile = (ua: string, touchPoints: number) => (
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)
);

const isSafariEngine = (ua: string) => /AppleWebKit/.test(ua) && !/Chrome|Chromium|Android/.test(ua);

// Which steps to show for a blocked microphone.
export const getMicSteps = (ua = navigator.userAgent, touchPoints = navigator.maxTouchPoints): MicSteps => {
  if (isAppleMobile(ua, touchPoints)) return /CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo/.test(ua) ? 'iphoneApp' : 'iphone';
  if (/Android/.test(ua)) return 'android';
  return isSafariEngine(ua) ? 'mac' : 'desktop';
};

// Pages opened inside another app (LINE, Instagram...) or from the home screen have no address bar to change settings in.
export const hasNoAddressBar = (ua = navigator.userAgent, touchPoints = navigator.maxTouchPoints) => (
  /FBAN|FBAV|Instagram|\bLine\/|MicroMessenger|KAKAOTALK|; wv\)/.test(ua)
  || (isAppleMobile(ua, touchPoints) && !/Safari\//.test(ua))
  || Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
);

export const askForMic = (constraints: MediaStreamConstraints): Promise<MediaStream> => (
  navigator.mediaDevices?.getUserMedia
    ? navigator.mediaDevices.getUserMedia(constraints)
    : Promise.reject(new Error('unsupported'))
);

const pageForbidsMic = () => {
  if (window.self === window.top) return false;
  const policy = (document as any).permissionsPolicy || (document as any).featurePolicy;
  return !policy?.allowsFeature?.('microphone');
};

export const explainMicError = async (error: any, waitedMs: number): Promise<MicProblem> => {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return 'page';

  switch (error?.name) {
    case 'NotFoundError':
      return 'none';
    case 'NotAllowedError':
    case 'SecurityError': {
      if (pageForbidsMic()) return 'page';
      if (waitedMs > NO_QUESTION_MS) {
        // Safari asks again after a refusal; Chrome asks again only if its question was closed without an answer.
        if (isSafariEngine(navigator.userAgent)) return 'ask';
        const isChrome = /Chrome/.test(navigator.userAgent);
        const status = await navigator.permissions?.query({ name: 'microphone' as PermissionName }).catch(() => null);
        if (isChrome && status?.state === 'prompt') return 'ask';
      }
      return hasNoAddressBar() ? 'page' : 'blocked';
    }
    default:
      return 'busy';
  }
};

// Older Safari versions ask again only after the page is loaded again. The language and the chosen sample are kept.
// The start address is used because the web server knows no other page of the app. The part after # is never sent to it.
export const needsReloadToAskAgain = (problem: MicProblem, waitedMs: number) => (
  problem === 'blocked' && waitedMs <= NO_QUESTION_MS && isSafariEngine(navigator.userAgent)
);
const RECORDING_HASH = '#record';
export const reloadAtRecording = () => window.location.replace(`${process.env.PUBLIC_URL}/${RECORDING_HASH}`);
export const shouldOpenAtRecording = () => window.location.hash === RECORDING_HASH;
// Read once, before the app moves on to the recording page and the address loses the #.
export const isAfterReload = shouldOpenAtRecording();
