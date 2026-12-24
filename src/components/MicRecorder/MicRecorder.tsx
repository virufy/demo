/* eslint-disable react/require-default-props */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import React from 'react';
import Timer from 'react-compound-timer';
import { useTranslation } from 'react-i18next';

// Components
import MicHelp, { MicFailure } from 'components/MicHelp';

// Utils
import {
  askForMic, explainMicError, isAfterReload, needsReloadToAskAgain, reloadAtRecording,
} from 'helper/micAccess';
import RecorderService from 'helper/audio/RecorderService';
import FileHelper from 'helper/fileHelper';
// eslint-disable-next-line
import { getDuration } from 'helper/getDuration';

// Images
import StartSVG from 'assets/icons/start.svg';
import StopSVG from 'assets/icons/stop.svg';

// Styles
import {
  MicRecorderContainer,
  MicRecorderButton,
  MicRecorderStartImage,
  MicRecorderStopImage,
  MicRecorderTimerContainer,
  MicRecorderTimerReleaseTextContainer,
  MicRecorderTextP,
  MicButtonsContainer,
  MicNote,
  MicButtonWithText,
} from './style';

interface MicRecorderProps {
  className?: string;
  maxTimeInSeconds?: number;
  onNewRecord: (file: File, humanReadableSize: string) => void;
  delay?: number;
  recordingFile: any;
}

const baseConfig = {
  usingMediaRecorder: false,
  sampleRate: 48000,
  manualEncoderId: 'wav', // wav / mp3 / flac
  processorBufferSize: 2048, // 4096 flac / 2048 wav
};

// If the browser's question is still unanswered this long after Record was tapped, tell the visitor to look for it.
const UNANSWERED_MS = 5000;

export interface RecorderServiceType {
  config: {
    broadcastAudioProcessEvents: boolean; // default: false
    createAnalyserNode: boolean; // default: false
    createDynamicsCompressorNode: boolean; // default: false
    forceScriptProcessor: false; // default: false
    manualEncoderId: string; // default: 'wav'
    micGain: number; // default: 1.0
    processorBufferSize: number; // default: 2048
    stopTracksAndCloseCtxWhenFinished: boolean; // default: true
    usingMediaRecorder: boolean; // default: typeof window.MediaRecorder !== 'undefined'
    enableEchoCancellation: boolean; // default: true
    sampleRate: number; // default: 44100
  };
  em: DocumentFragment;
  startRecording: (timeslice?: number) => Promise<boolean>;
  cancelStart: () => void;
  stopRecording: () => void;
  cleanup: () => void;
}

const MicRecorder = ({
  className = '',
  maxTimeInSeconds = 30, // 30 segs
  onNewRecord,
  delay = 500, // 500ms
  recordingFile,
}: MicRecorderProps) => {
  // Hooks
  const { t } = useTranslation();

  // Refs
  const recordingService = React.useRef<RecorderServiceType>();
  const audioSamples = React.useRef<number>(0);
  const timerRef = React.useRef<any>();
  const timeout = React.useRef<NodeJS.Timeout>();
  const target = React.useRef<HTMLButtonElement>();
  const recordButton = React.useRef<HTMLButtonElement>(null);
  const permissionStream = React.useRef<MediaStream>();
  const micRequest = React.useRef<object | null>(null); // only the newest request may change the screen
  const unanswered = React.useRef<NodeJS.Timeout>();
  const starting = React.useRef<boolean>(false);

  // States
  const [failure, setFailure] = React.useState<MicFailure | null>(null);
  const [recordingInProgress, setRecordingInProgress] = React.useState<boolean>();
  const [showReleaseText, setShowReleaseText] = React.useState<boolean>(false);
  const [longPressTriggered, setLongPressTriggered] = React.useState<boolean>(false);

  // Handlers
  const onAudioProcess = React.useCallback((e: any) => {
    audioSamples.current += 1;
    const { inputBuffer, outputBuffer } = e.detail;
    for (let channel = 0; channel < outputBuffer.numberOfChannels; channel += 1) {
      const inputData = inputBuffer.getChannelData(channel);
      const outputData = outputBuffer.getChannelData(channel);
      // Each sample
      for (let sample = 0; sample < inputBuffer.length; sample += 1) {
        outputData[sample] = inputData[sample];
      }
    }
  }, []);

  const onNewRecording = React.useCallback(async (e: any) => {
    const { detail } = e;
    const { recording } = detail;
    const blob = await fetch(recording.blobUrl).then(r => r.blob());
    URL.revokeObjectURL(recording.blobUrl);
    const fileName = `Filename.${baseConfig.manualEncoderId}`;

    const file = FileHelper.blobToFile(blob, fileName);
    const humanReadableSize = FileHelper.sizeAsHuman(file.size, true);

    onNewRecord(file, humanReadableSize);
  }, [onNewRecord]);

  // Marks a new microphone request. Returns a check that is true while no newer request was made and the page is open.
  const newMicRequest = React.useCallback(() => {
    if (unanswered.current) clearTimeout(unanswered.current);
    const started = Date.now();
    const request = {};
    micRequest.current = request;
    return { isCurrent: () => micRequest.current === request, waited: () => Date.now() - started };
  }, []);

  const showWhenUnanswered = React.useCallback((isCurrent: () => boolean) => {
    unanswered.current = setTimeout(() => {
      if (isCurrent()) setFailure({ kind: 'waiting', stillFailing: false });
    }, UNANSWERED_MS);
  }, []);

  // This stream only checks microphone permission. It stays open while the recorder is on screen, so browsers
  // do not ask again, and is closed when the visitor leaves the page.
  const checkMic = React.useCallback((isRetry: boolean) => {
    const { isCurrent, waited } = newMicRequest();
    if (isRetry) showWhenUnanswered(isCurrent);

    return askForMic({ audio: { echoCancellation: recordingService.current?.config.enableEchoCancellation } })
      .then(stream => {
        if (!isCurrent()) { // a newer request replaced this one, or the visitor has left the page
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        permissionStream.current = stream;
        if (unanswered.current) clearTimeout(unanswered.current);
        setFailure(null);
        if (isRetry) recordButton.current?.focus();
      })
      .catch(async error => {
        const waitedMs = waited();
        const kind = await explainMicError(error, waitedMs);
        if (!isCurrent()) return;
        if (unanswered.current) clearTimeout(unanswered.current);
        if (isRetry && needsReloadToAskAgain(kind, waitedMs)) {
          reloadAtRecording();
          return;
        }
        setFailure({ kind, stillFailing: isRetry || isAfterReload });
      });
  }, [newMicRequest, showWhenUnanswered]);

  const handleInterrupted = React.useCallback(() => {
    setRecordingInProgress(false);
    timerRef.current?.stop();
    timerRef.current?.setTime(0);
    setFailure({ kind: 'stopped', stillFailing: false });
  }, []);

  // Effects
  React.useEffect(() => {
    recordingService.current = new RecorderService({
      ...baseConfig,
      onRecording: onNewRecording,
      onAudioProcesss: onAudioProcess,
      onInterrupted: handleInterrupted,
    }) as RecorderServiceType;

    checkMic(false);

    // Always start with timer reset to 0 for a fresh recording UI,
    // regardless of any previously saved recording file.
    if (timerRef.current) {
      timerRef.current?.setTime(0);
    }

    return () => {
      micRequest.current = null;
      if (unanswered.current) clearTimeout(unanswered.current);
      permissionStream.current?.getTracks().forEach(track => track.stop());
      if (recordingService.current) {
        recordingService.current.cleanup();
        recordingService.current.stopRecording(); // no effect unless a recording is still running
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While the message is shown, the microphone is off.
  React.useEffect(() => {
    if (failure) {
      permissionStream.current?.getTracks().forEach(track => track.stop());
      permissionStream.current = undefined;
    }
  }, [failure]);

  // Handlers
  const handleRetry = React.useCallback(() => {
    recordingService.current?.cancelStart();
    starting.current = false;
    checkMic(true);
  }, [checkMic]);

  const handleStartRecording = React.useCallback(() => {
    if (recordingService.current && !starting.current) {
      audioSamples.current = 0;
      starting.current = true;
      // The check made when the page opened may still be waiting for the same answer. This request replaces it.
      const { isCurrent, waited } = newMicRequest();
      showWhenUnanswered(isCurrent);
      recordingService.current
        .startRecording()
        .then(started => {
          if (!started || !isCurrent()) return;
          starting.current = false;
          if (unanswered.current) clearTimeout(unanswered.current);
          setFailure(null);
          setRecordingInProgress(true);
          if (timerRef.current) {
            timerRef.current.reset();
            timerRef.current?.setTime(0);
            timerRef.current.start();
          }
        })
        .catch(async error => {
          const kind = await explainMicError(error, waited());
          if (!isCurrent()) return;
          starting.current = false;
          if (unanswered.current) clearTimeout(unanswered.current);
          setFailure({ kind, stillFailing: false });
        });
    }
  }, [newMicRequest, showWhenUnanswered]);

  const handleStopRecording = React.useCallback(() => {
    if (recordingService.current) {
      recordingService.current.stopRecording();
      setRecordingInProgress(false);
      if (timerRef.current) {
        timerRef.current.stop();
      }
    }
  }, []);

  const handleFormatValue = React.useCallback((value: number) => (value < 10 ? `0${value}` : value), []);

  const preventDefault = (event: any) => {
    if (!('touches' in event)) event.preventDefault();
  };

  const handleStartLongPress = React.useCallback(
    event => {
      if (event.target) {
        event.target.addEventListener('touchend', preventDefault, {
          passive: false,
        });
        target.current = event.target;
      }
      timeout.current = setTimeout(() => {
        setShowReleaseText(true);
        setLongPressTriggered(true);
      }, delay);
    },
    [delay],
  );

  const handleEndLongPress = React.useCallback(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
    if (longPressTriggered) {
      setShowReleaseText(false);
    }
    setLongPressTriggered(false);
    if (target.current) {
      target.current.removeEventListener('touchend', preventDefault);
    }
  },
  [longPressTriggered]);

  return (
    <>
      {failure && <MicHelp failure={failure} onRetry={handleRetry} />}
      <MicRecorderContainer className={className} hidden={Boolean(failure)}>
        <MicRecorderTimerReleaseTextContainer>
          <MicRecorderTextP
            show={showReleaseText}
          >
            {recordingInProgress ? t('recordingsIntroduction:releaseButtonStop') : t('recordingsIntroduction:releaseButtonStart')}
          </MicRecorderTextP>
        </MicRecorderTimerReleaseTextContainer>
        <MicRecorderTimerContainer>
          <Timer
            ref={timerRef}
            startImmediately={false}
            checkpoints={[
              {
                time: maxTimeInSeconds * 1000,
                callback: handleStopRecording,
              },
            ]}
          >
            <Timer.Minutes />
            :
            <Timer.Seconds formatValue={handleFormatValue} />
          </Timer>
        </MicRecorderTimerContainer>
        <MicButtonsContainer>
          <MicButtonWithText>
            <MicRecorderButton
              ref={recordButton}
              type="button"
              aria-label={t('recordingsIntroduction:recordCough.record')}
              disabled={recordingInProgress}
              onClick={handleStartRecording}
              onMouseDown={handleStartLongPress}
              onMouseUp={handleEndLongPress}
              onTouchStart={handleStartLongPress}
              onTouchEnd={handleEndLongPress}
              onMouseLeave={handleEndLongPress}
            >
              <MicRecorderStartImage
                src={StartSVG}
                alt=""
              />
            </MicRecorderButton>
            <MicNote aria-hidden>{t('recordingsIntroduction:recordCough.record')}</MicNote>
          </MicButtonWithText>
          <MicButtonWithText>
            <MicRecorderButton
              type="button"
              aria-label={t('recordingsIntroduction:recordCough.stop')}
              disabled={!recordingInProgress}
              onClick={handleStopRecording}
              onMouseDown={handleStartLongPress}
              onMouseUp={handleEndLongPress}
              onTouchStart={handleStartLongPress}
              onTouchEnd={handleEndLongPress}
              onMouseLeave={handleEndLongPress}
            >
              <MicRecorderStopImage
                src={StopSVG}
                alt=""
              />
            </MicRecorderButton>
            <MicNote aria-hidden>{t('recordingsIntroduction:recordCough.stop')}</MicNote>
          </MicButtonWithText>
        </MicButtonsContainer>
      </MicRecorderContainer>
    </>
  );
};

export default React.memo(MicRecorder);
