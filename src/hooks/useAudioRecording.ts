import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioRecorder, AudioModule, RecordingPresets } from "expo-audio";

const SILENCE_THRESHOLD = -40; // dB - adjust based on testing
const SILENCE_DURATION_MS = 3000; // 3 seconds of silence to stop

export type RecordingStatus =
  | "idle"
  | "requesting_permission"
  | "recording"
  | "stopping"
  | "stopped";

export const useAudioRecording = () => {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [metering, setMetering] = useState<number>(-160);
  const [error, setError] = useState<string | null>(null);

  const silenceStartRef = useRef<number | null>(null);
  const meteringIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const onSilenceDetectedRef = useRef<(() => void) | null>(null);

  // Request permissions
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      setStatus("requesting_permission");
      const permissionStatus =
        await AudioModule.requestRecordingPermissionsAsync();

      if (!permissionStatus.granted) {
        setError("Microphone permission denied");
        setStatus("idle");
        return false;
      }

      return true;
    } catch (err) {
      console.error("Permission error:", err);
      setError("Failed to request microphone permission");
      setStatus("idle");
      return false;
    }
  }, []);

  // Start recording
  const startRecording = useCallback(
    async (onSilenceDetected?: () => void): Promise<boolean> => {
      try {
        setError(null);
        setAudioUri(null);

        const hasPermission = await requestPermissions();
        if (!hasPermission) return false;

        // Store callback for silence detection
        onSilenceDetectedRef.current = onSilenceDetected || null;

        // Enable recording mode on iOS
        await AudioModule.setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });

        // Start recording
        await audioRecorder.record();
        setStatus("recording");

        // Start metering interval for silence detection
        silenceStartRef.current = null;
        meteringIntervalRef.current = setInterval(() => {
          if (audioRecorder.isRecording) {
            const currentMetering = audioRecorder.currentMetering ?? -160;
            setMetering(currentMetering);

            // Silence detection logic
            if (currentMetering < SILENCE_THRESHOLD) {
              // Sound is below threshold (silence)
              if (silenceStartRef.current === null) {
                silenceStartRef.current = Date.now();
              } else {
                const silenceDuration = Date.now() - silenceStartRef.current;
                if (silenceDuration >= SILENCE_DURATION_MS) {
                  // 3 seconds of silence detected
                  console.log("Silence detected, stopping recording...");
                  onSilenceDetectedRef.current?.();
                }
              }
            } else {
              // Sound detected, reset silence timer
              silenceStartRef.current = null;
            }
          }
        }, 100); // Check every 100ms

        return true;
      } catch (err) {
        console.error("Recording error:", err);
        setError("Failed to start recording");
        setStatus("idle");
        return false;
      }
    },
    [audioRecorder, requestPermissions]
  );

  // Stop recording
  const stopRecording = useCallback(async (): Promise<string | null> => {
    try {
      // Clear metering interval
      if (meteringIntervalRef.current) {
        clearInterval(meteringIntervalRef.current);
        meteringIntervalRef.current = null;
      }

      if (!audioRecorder.isRecording) {
        setStatus("idle");
        return null;
      }

      setStatus("stopping");

      const uri = await audioRecorder.stop();

      // Reset audio mode after recording
      await AudioModule.setAudioModeAsync({
        allowsRecording: false,
      });

      setAudioUri(uri);
      setStatus("stopped");
      setMetering(-160);

      return uri;
    } catch (err) {
      console.error("Stop recording error:", err);
      setError("Failed to stop recording");
      setStatus("idle");
      return null;
    }
  }, [audioRecorder]);

  // Cancel recording
  const cancelRecording = useCallback(async () => {
    if (meteringIntervalRef.current) {
      clearInterval(meteringIntervalRef.current);
      meteringIntervalRef.current = null;
    }

    if (audioRecorder.isRecording) {
      await audioRecorder.stop();
    }

    // Reset audio mode
    await AudioModule.setAudioModeAsync({
      allowsRecording: false,
    });

    setStatus("idle");
    setAudioUri(null);
    setMetering(-160);
    setError(null);
  }, [audioRecorder]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (meteringIntervalRef.current) {
        clearInterval(meteringIntervalRef.current);
      }
    };
  }, []);

  return {
    status,
    audioUri,
    metering,
    error,
    isRecording: status === "recording",
    startRecording,
    stopRecording,
    cancelRecording,
  };
};
