import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { memo, useCallback, useMemo } from "react";
import TextComponent from "../text/text.component";
import useTaskStore, { ETaskStatus, TTask } from "@/stores/task.store";
import { cva } from "class-variance-authority";
import CalendarIcon from "@/assets/icons/calendar.icon";
import { formatDate } from "date-fns";
import PencilLineIcon from "@/assets/icons/pencil-line.icon";
import DeleteIcon from "@/assets/icons/delete.icon";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { TNavigationStackParamList } from "@/navigation/navigation-container";
import { showMessage } from "react-native-flash-message";
import CheckIcon from "@/assets/icons/check.icon";
import CloseIcon from "@/assets/icons/close.icon";

const taskStatusClassName = cva("rounded-lg p-2", {
  variants: {
    status: {
      [ETaskStatus.PENDING]: "bg-orange-500/5",
      [ETaskStatus.COMPLETED]: "bg-primary/5",
    },
  },
});

const taskStatusTextClassName = cva("text-xs", {
  variants: {
    status: {
      [ETaskStatus.PENDING]: "text-orange-500",
      [ETaskStatus.COMPLETED]: "text-primary",
    },
  },
});

const TaskStatusComponent: React.FC<{ status: ETaskStatus }> = ({
  status = ETaskStatus.PENDING,
}) => {
  return (
    <View className={taskStatusClassName({ status })}>
      <TextComponent className={taskStatusTextClassName({ status })}>
        {status}
      </TextComponent>
    </View>
  );
};

const TaskCardComponent: React.FC<TTask> = ({
  title,
  description,
  endAt = new Date(),
  status,
  id,
  createdAt,
  updatedAt,
}) => {
  const { navigate } =
    useNavigation<NativeStackNavigationProp<TNavigationStackParamList>>();
  const deleteTask = useTaskStore((state) => state?.deleteTask);
  const markAsCompleted = useTaskStore((state) => state?.markAsCompleted);
  const markAsPending = useTaskStore((state) => state?.markAsPending);

  const isCompleted = useMemo(() => {
    return status === ETaskStatus.COMPLETED;
  }, [status]);

  const onMarkAsCompletedButtonPress = useCallback(() => {
    markAsCompleted(id);
    showMessage({
      message: `${title} marked as completed successfully`,
      type: "success",
      duration: 3000,
    });
  }, [id, markAsCompleted, title]);

  const onMarkAsPendingButtonPress = useCallback(() => {
    markAsPending(id);
    showMessage({
      message: `${title} marked as pending successfully`,
      type: "success",
      duration: 3000,
    });
  }, [id, markAsPending, title]);
  const onEditButtonPress = useCallback(() => {
    navigate("add-task", { id });
  }, [id, navigate]);
  const onDeleteButtonPress = useCallback(() => {
    deleteTask(id);
    showMessage({
      message: `${title} deleted successfully`,
      type: "success",
      duration: 3000,
    });
  }, [id, deleteTask, title]);

  return (
    <View className="bg-black/5 rounded-lg p-4 gap-4 mb-5">
      <View className="flex flex-row items-center gap-4">
        <View className="flex-1 gap-1">
          <TextComponent className="font-bold">
            {title || "Task title"}
          </TextComponent>
          <TextComponent className="text-sm opacity-60">
            {description || "Task description"}
          </TextComponent>
        </View>
        <TaskStatusComponent status={status} />
      </View>
      <View className="flex flex-row items-center gap-2">
        <View className="flex-1 gap-2 flex-row items-center">
          <CalendarIcon size={16} color="#4364F7" />
          <TextComponent className="text-sm opacity-60">
            {formatDate(new Date(endAt), "dd MMM yyyy")}
          </TextComponent>
        </View>
        <View className="flex flex-row items-center gap-1">
          {isCompleted && (
            <TouchableOpacity
              onPress={onMarkAsPendingButtonPress}
              className="p-2"
            >
              <CloseIcon size={16} color="#000000" opacity={0.6} />
            </TouchableOpacity>
          )}
          {!isCompleted && (
            <TouchableOpacity onPress={onEditButtonPress} className="p-2">
              <PencilLineIcon size={16} color="#000000" opacity={0.6} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onDeleteButtonPress} className="p-2">
            <DeleteIcon size={16} color="#ff0000" opacity={0.6} />
          </TouchableOpacity>
          {!isCompleted && (
            <TouchableOpacity
              onPress={onMarkAsCompletedButtonPress}
              className="p-2"
            >
              <CheckIcon size={16} color="#087233FF" opacity={0.6} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default memo(TaskCardComponent);

const styles = StyleSheet.create({});
