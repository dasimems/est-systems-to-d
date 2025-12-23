import { StyleSheet, TouchableOpacity, View } from "react-native";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import MicrophoneIcon from "@/assets/icons/microphone.icon";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
  withSpring,
} from "react-native-reanimated";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "@/utils/variables";
import { cn } from "@/utils/classnames";
import CloseIcon from "@/assets/icons/close.icon";
import TextComponent from "../text/text.component";
import { useAudioRecording } from "@/hooks/useAudioRecording";
import {
  analyzeAudioForTasks,
  convertAITasksToAppTasks,
} from "@/services/ai.service";
import useTaskStore from "@/stores/task.store";
import { showMessage } from "react-native-flash-message";

type ViewState = "idle" | "recording" | "analyzing" | "success" | "error";

const AudioWaveBar = ({
  index,
  metering,
  isRecording,
}: {
  index: number;
  metering: number;
  isRecording: boolean;
}) => {
  const animatedHeight = useSharedValue(20);

  useEffect(() => {
    if (isRecording) {
      // Convert metering (typically -160 to 0) to a height value
      const normalizedLevel = Math.max(0, (metering + 60) / 60); // -60 to 0 range
      const targetHeight = 20 + normalizedLevel * 80; // 20 to 100 range

      // Add some randomness and delay based on index for wave effect
      const delay = index * 50;
      setTimeout(() => {
        animatedHeight.value = withSpring(targetHeight, {
          damping: 10,
          stiffness: 100,
        });
      }, delay);
    } else {
      animatedHeight.value = withTiming(20, { duration: 300 });
    }
  }, [metering, isRecording, index, animatedHeight]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: animatedHeight.value,
  }));

  return (
    <Animated.View
      style={[animatedStyle]}
      className="w-1 bg-white/80 rounded-full mx-0.5"
    />
  );
};

const AnalyzingAnimation = () => {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 500 }),
        withTiming(1, { duration: 500 })
      ),
      -1,
      true
    );
  }, [rotation, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }, { scale: scale.value }],
  }));

  return (
    <View className="items-center justify-center">
      <Animated.View
        style={[animatedStyle]}
        className="w-20 h-20 border-4 border-white/30 border-t-white rounded-full"
      />
      <TextComponent className="text-white text-lg mt-6 font-medium">
        Analyzing your voice...
      </TextComponent>
      <TextComponent className="text-white/70 text-sm mt-2">
        Extracting tasks from recording
      </TextComponent>
    </View>
  );
};

const RecordingUI = memo(
  ({
    metering,
    isRecording,
    silenceCountdown,
  }: {
    metering: number;
    isRecording: boolean;
    silenceCountdown: number | null;
  }) => {
    const pulseScale = useSharedValue(1);

    useEffect(() => {
      if (isRecording) {
        pulseScale.value = withRepeat(
          withSequence(
            withTiming(1.15, { duration: 800 }),
            withTiming(1, { duration: 800 })
          ),
          -1,
          true
        );
      } else {
        cancelAnimation(pulseScale);
        pulseScale.value = 1;
      }
    }, [isRecording, pulseScale]);

    const pulseStyle = useAnimatedStyle(() => ({
      transform: [{ scale: pulseScale.value }],
    }));

    return (
      <View className="items-center justify-center flex-1">
        <Animated.View
          style={[pulseStyle]}
          className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-8"
        >
          <View className="w-16 h-16 bg-white/30 rounded-full items-center justify-center">
            <MicrophoneIcon size={32} color="white" />
          </View>
        </Animated.View>

        <View className="flex-row items-center justify-center h-24 mb-6">
          {Array.from({ length: 15 }).map((_, index) => (
            <AudioWaveBar
              key={index}
              index={index}
              metering={metering}
              isRecording={isRecording}
            />
          ))}
        </View>
        <TextComponent className="text-white text-xl font-semibold mb-2">
          {isRecording ? "Listening..." : "Starting..."}
        </TextComponent>
        <TextComponent className="text-white/70 text-sm text-center px-8">
          Speak your tasks clearly. Recording will stop after 3 seconds of
          silence.
        </TextComponent>

        {silenceCountdown !== null && silenceCountdown > 0 && (
          <View className="mt-4 bg-white/20 px-4 py-2 rounded-full">
            <TextComponent className="text-white text-sm">
              Stopping in {silenceCountdown}s...
            </TextComponent>
          </View>
        )}
      </View>
    );
  }
);

const HomeFabButtonComponent = () => {
  const [isOpened, setIsOpened] = useState(false);
  const [viewState, setViewState] = useState<ViewState>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);

  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const borderRadius = useSharedValue(WINDOW_HEIGHT);

  const createBulkTasks = useTaskStore((state) => state.createBulkTasks);

  const {
    metering,
    isRecording,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useAudioRecording();

  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isProcessingRef = useRef(false);

  const animateView = useCallback(
    (open: boolean) => {
      if (open) {
        width.value = withTiming(WINDOW_WIDTH, { duration: 300 });
        height.value = withTiming(WINDOW_HEIGHT, { duration: 300 });
        borderRadius.value = withTiming(0, { duration: 300 });
      } else {
        width.value = withTiming(0, { duration: 300 });
        height.value = withTiming(0, { duration: 300 });
        borderRadius.value = withTiming(WINDOW_HEIGHT, { duration: 300 });
      }
    },
    [width, height, borderRadius]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    borderTopLeftRadius: borderRadius.value,
  }));

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setSilenceCountdown(null);
  }, []);

  // Close the view and reset state
  const closeView = useCallback(() => {
    clearTimers();
    cancelRecording();
    animateView(false);
    setViewState("idle");
    setStatusMessage("");
    isProcessingRef.current = false;

    // Delay state reset for animation
    setTimeout(() => {
      setIsOpened(false);
    }, 300);
  }, [animateView, cancelRecording, clearTimers]);

  // Handle silence detection and stop recording
  const handleSilenceDetected = useCallback(async () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    clearTimers();

    try {
      // Stop recording and get the audio URI
      const audioUri = await stopRecording();

      if (!audioUri) {
        setStatusMessage("No audio recorded. Please try again.");
        showMessage({
          message: "No audio recorded",
          type: "warning",
          duration: 3000,
        });
        closeView();
        return;
      }

      // Switch to analyzing state
      setViewState("analyzing");

      // Analyze the audio
      const result = await analyzeAudioForTasks(audioUri);

      // Always close the view after analysis (regardless of success/failure)
      if (result.success && result.tasks.length > 0) {
        // Convert AI tasks to app tasks and add them
        const appTasks = convertAITasksToAppTasks(result.tasks);
        createBulkTasks(appTasks);

        showMessage({
          message: `${result.tasks.length} task${result.tasks.length > 1 ? "s" : ""} added successfully!`,
          type: "success",
          duration: 3000,
        });
      } else {
        showMessage({
          message:
            result.message ||
            "No tasks could be extracted from your recording. Please try again.",
          type: "warning",
          duration: 3000,
        });
      }

      // Close the view
      closeView();
    } catch (error) {
      console.error("Error processing recording:", error);
      showMessage({
        message: "Failed to process recording. Please try again.",
        type: "danger",
        duration: 3000,
      });
      closeView();
    }
  }, [stopRecording, createBulkTasks, closeView, clearTimers]);

  // Start the recording flow
  const handleOpen = useCallback(async () => {
    setIsOpened(true);
    animateView(true);
    setViewState("recording");

    // Wait for animation to complete before starting recording
    setTimeout(async () => {
      const started = await startRecording(() => {
        handleSilenceDetected();
      });

      if (!started) {
        showMessage({
          message:
            "Failed to start recording. Please check microphone permissions.",
          type: "danger",
          duration: 3000,
        });
        closeView();
      }
    }, 400);
  }, [animateView, startRecording, handleSilenceDetected, closeView]);

  const handleClose = useCallback(() => {
    if (viewState === "analyzing") {
      return;
    }
    closeView();
  }, [viewState, closeView]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return (
    <View className={cn("absolute bottom-0 right-0")}>
      <Animated.View
        className="bg-primary bottom-0 right-0 overflow-hidden"
        style={[animatedStyle]}
      >
        {isOpened && (
          <SafeAreaView edges={["top", "bottom"]} className="flex-1">
            {/* Close button header - hidden during analyzing */}
            {viewState !== "analyzing" && (
              <View className="flex-row justify-end px-4 pt-2">
                <TouchableOpacity
                  onPress={handleClose}
                  activeOpacity={1}
                  className="p-2"
                >
                  <CloseIcon color="white" size={24} />
                </TouchableOpacity>
              </View>
            )}

            {/* Content based on state */}
            <View className="flex-1 items-center justify-center px-6">
              {viewState === "recording" && (
                <RecordingUI
                  metering={metering}
                  isRecording={isRecording}
                  silenceCountdown={silenceCountdown}
                />
              )}

              {viewState === "analyzing" && <AnalyzingAnimation />}
            </View>
          </SafeAreaView>
        )}
      </Animated.View>

      {/* FAB Button */}
      {!isOpened && (
        <SafeAreaView
          edges={["bottom"]}
          className="absolute bottom-0 right-horizontal"
        >
          <TouchableOpacity
            onPress={handleOpen}
            activeOpacity={1}
            className="bg-primary rounded-full p-4"
          >
            <MicrophoneIcon size={24} color="white" />
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
};

export default memo(HomeFabButtonComponent);

const styles = StyleSheet.create({});
