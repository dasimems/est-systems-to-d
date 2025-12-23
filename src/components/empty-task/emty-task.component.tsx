import { StyleSheet, Text, View } from "react-native";
import React, { memo } from "react";
import ContainerComponent from "../container/container.component";
import TextComponent from "../text/text.component";
import ButtonComponent from "../button/button.component";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { TNavigationStackParamList } from "@/navigation/navigation-container";

const EmptyTaskComponent = () => {
  const { navigate } =
    useNavigation<NativeStackNavigationProp<TNavigationStackParamList>>();
  return (
    <ContainerComponent className="items-center justify-center gap-4">
      <TextComponent className="opacity-60 max-w-[210px] text-center">
        No tasks found! Create a task to see it here
      </TextComponent>
      <ButtonComponent
        variant={"outline"}
        onPress={() => navigate("add-task")}
        size="sm"
      >
        Proceed to create task
      </ButtonComponent>
    </ContainerComponent>
  );
};

export default memo(EmptyTaskComponent);

const styles = StyleSheet.create({});
