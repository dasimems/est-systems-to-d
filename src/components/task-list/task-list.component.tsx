import { StyleSheet, Text, View } from "react-native";
import React, { memo, useCallback, useMemo } from "react";
import useTaskStore, { ETaskStatus, TTask } from "@/stores/task.store";
import ContainerComponent from "../container/container.component";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { TNavigationStackParamList } from "@/navigation/navigation-container";
import EmptyTaskComponent from "../empty-task/emty-task.component";
import TaskCardComponent from "../task-card/task-card.component";
import { FlashList, ListRenderItem } from "@shopify/flash-list";

export enum ETaskListType {
  ALL = "all",
  PENDING = "pending",
  COMPLETED = "completed",
}

const TaskListComponent: React.FC<{
  type: ETaskListType;
}> = ({ type }) => {
  const { navigate } =
    useNavigation<NativeStackNavigationProp<TNavigationStackParamList>>();
  const tasks = useTaskStore((state) => state?.tasks);
  const allTaskList = useMemo(() => {
    return Array.from(tasks?.values() || []);
  }, [tasks]);
  const filteredTask = useMemo(() => {
    if (type === ETaskListType.PENDING) {
      return allTaskList.filter((task) => task?.status === ETaskStatus.PENDING);
    }
    if (type === ETaskListType.COMPLETED) {
      return allTaskList.filter(
        (task) => task?.status === ETaskStatus.COMPLETED
      );
    }
    return allTaskList;
  }, [allTaskList, type]);
  const renderItem = useCallback<ListRenderItem<TTask>>(({ item }) => {
    return <TaskCardComponent {...item} />;
  }, []);
  return (
    <ContainerComponent>
      {filteredTask.length < 1 && <EmptyTaskComponent />}
      {filteredTask.length > 0 && (
        <FlashList
          data={filteredTask}
          renderItem={renderItem}
          keyExtractor={(item) => item?.id || ""}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-4 px-horizontal pb-20"
        />
      )}
    </ContainerComponent>
  );
};

export default memo(TaskListComponent);

const styles = StyleSheet.create({});
