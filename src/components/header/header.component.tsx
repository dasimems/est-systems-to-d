import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { memo, useCallback } from "react";
import TextComponent from "../text/text.component";
import { cn } from "@/utils/classnames";
import ArrowLeftIcon from "@/assets/icons/arrow-left.icon";
import { useNavigation } from "@react-navigation/native";

type THeaderComponentProps = {
  title: string;
  rightContent?: React.ReactNode;
  className?: string;
  showBackButton?: boolean;
};

const HeaderComponent: React.FC<THeaderComponentProps> = ({
  title,
  rightContent,
  className,
  showBackButton = false,
}) => {
  const navigation = useNavigation();
  const onBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  return (
    <View className={cn("flex-row items-center justify-between", className)}>
      <View className="flex-row items-center gap-5">
        {showBackButton && (
          <TouchableOpacity onPress={onBack}>
            <ArrowLeftIcon size={24} color="black" />
          </TouchableOpacity>
        )}
        <TextComponent size="large">{title}</TextComponent>
      </View>
      {rightContent && rightContent}
    </View>
  );
};

export default memo(HeaderComponent);

const styles = StyleSheet.create({});
