import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { memo, useCallback } from "react";
import { Calendar } from "react-native-calendars";
import { cva } from "class-variance-authority";
import { formatDate } from "date-fns";
import TextComponent from "../text/text.component";
import LabelComponent from "../form/label/label.component";

interface DateSelectorProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  isFetchingAvailableSlots?: boolean;
  label?: string;
  error?: string;
}

const today = new Date().toISOString().split("T")[0];

const dayComponentClassName = cva(
  "size-8 rounded-full items-center justify-start",
  {
    variants: {
      isActive: {
        true: "bg-primary",
        false: "bg-primary/10",
      },
      isTodaysDate: {
        true: "",
        false: "",
      },
      isDisabled: {
        true: "opacity-60",
        false: "",
      },
    },
    defaultVariants: {
      isActive: false,
    },
  }
);

const dayActiveTextClassName = cva("", {
  variants: {
    isActive: {
      true: "text-white",
      false: "text-black dark:text-white",
    },
    isDisabled: {
      true: "opacity-60",
      false: "",
    },
  },
  defaultVariants: {
    isActive: false,
    isDisabled: false,
  },
});

const CalendarComponent: React.FC<DateSelectorProps> = ({
  label,
  selectedDate,
  onDateSelect,
  error,
}) => {
  const isDateSelected = useCallback(
    (date: Date) => {
      if (!selectedDate) return false;
      if (!date) return false;
      return (
        formatDate(selectedDate, "yyyy-MM-dd") ===
        formatDate(date, "yyyy-MM-dd")
      );
    },
    [selectedDate]
  );
  return (
    <View className="gap-3">
      {label && <LabelComponent label={label} />}
      <Calendar
        initialDate={today}
        minDate={today}
        // enableSwipeMonths
        theme={{
          calendarBackground: "#ffffff",
          backgroundColor: "#ffffff",
          dayTextColor: "#000000",
        }}
        className="bg-background"
        dayComponent={({ date, state }) => {
          const isToday = date?.dateString === today;
          const isDisabled =
            state === "disabled" ||
            new Date(date?.dateString || "") < new Date(today);
          const isActive = isDateSelected(new Date(date?.dateString || ""));
          return (
            <TouchableOpacity
              activeOpacity={isDisabled ? 1 : 0.8}
              disabled={isDisabled}
              onPress={() => {
                if (isDisabled) return;
                onDateSelect?.(new Date(date?.dateString || ""));
              }}
              className="w-full px-1"
            >
              <View
                className={dayComponentClassName({
                  isTodaysDate: isToday,
                  isDisabled,
                  isActive,
                })}
              >
                <TextComponent
                  className={dayActiveTextClassName({
                    isActive,
                    isDisabled,
                  })}
                >
                  {date?.day}
                </TextComponent>
              </View>
              {error && (
                <TextComponent className="text-red-500 text-xs">
                  {error}
                </TextComponent>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default memo(CalendarComponent);

const styles = StyleSheet.create({});
