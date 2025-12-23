import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { memo } from "react";
import ContainerComponent from "@/components/container/container.component";
import HeaderComponent from "@/components/header/header.component";
import TextComponent from "@/components/text/text.component";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import TaskListComponent, {
  ETaskListType,
} from "@/components/task-list/task-list.component";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { TNavigationStackParamList } from "@/navigation/navigation-container";
import TabNavBarComponent from "@/components/tab-nav/tab-nav.component";
import HomeFabButtonComponent from "@/components/home-fab-button/home-fab-button.component";

const CreateTaskButton = memo(() => {
  const { navigate } =
    useNavigation<NativeStackNavigationProp<TNavigationStackParamList>>();
  return (
    <TouchableOpacity
      className="border border-black/10 border-dashed rounded-md p-2 py-1"
      onPress={() => navigate("add-task")}
    >
      <TextComponent className="text-sm">Create Task</TextComponent>
    </TouchableOpacity>
  );
});

const AllTasksScreen = memo(() => {
  return <TaskListComponent type={ETaskListType.ALL} />;
});

const PendingTasksScreen = memo(() => {
  return <TaskListComponent type={ETaskListType.PENDING} />;
});

const CompletedTasksScreen = memo(() => {
  return <TaskListComponent type={ETaskListType.COMPLETED} />;
});
export type TTabStackParamList = {
  all: undefined;
  pending: undefined;
  completed: undefined;
};

const TabStack = createMaterialTopTabNavigator<TTabStackParamList>();

const HomeScreen = () => {
  return (
    <ContainerComponent isSafeAreaView>
      <HeaderComponent
        title="Tasks"
        className="px-horizontal"
        rightContent={<CreateTaskButton />}
      />
      <ContainerComponent>
        <TabStack.Navigator
          tabBar={(props) => <TabNavBarComponent {...props} />}
        >
          <TabStack.Screen
            name="all"
            component={AllTasksScreen}
            options={{ tabBarLabel: "All" }}
          />
          <TabStack.Screen
            name="pending"
            component={PendingTasksScreen}
            options={{ tabBarLabel: "Pending" }}
          />
          <TabStack.Screen
            name="completed"
            component={CompletedTasksScreen}
            options={{ tabBarLabel: "Completed" }}
          />
        </TabStack.Navigator>
      </ContainerComponent>
      <HomeFabButtonComponent />
    </ContainerComponent>
  );
};

export default memo(HomeScreen);

const styles = StyleSheet.create({});
