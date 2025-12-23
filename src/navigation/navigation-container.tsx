import { StyleSheet, Text, View } from "react-native";
import React, { memo } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "@/screens/home.screen";
import AddTaskScreen from "@/screens/add-task.screen";
import {
  DefaultTheme,
  NavigationContainer,
  NavigationContainerProps,
} from "@react-navigation/native";

export type TNavigationStackParamList = {
  home: undefined;
  "add-task"?: { id: string };
};

const Stack = createNativeStackNavigator<TNavigationStackParamList>();

const theme: NavigationContainerProps["theme"] = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#ffffff",
  },
};

const NavigationContainerComponent = () => {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        <Stack.Screen name="home" component={HomeScreen} />
        <Stack.Screen name="add-task" component={AddTaskScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default memo(NavigationContainerComponent);

const styles = StyleSheet.create({});
