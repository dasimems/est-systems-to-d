import NavigationContainer from "@/navigation/navigation-container";
import { themes } from "@/utils/colors";
import "@styles/global.css";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import FlashMessage from "react-native-flash-message";
import { StatusBar } from "expo-status-bar";

export default function App() {
  return (
    <GestureHandlerRootView className="flex-1">
      <View className="flex-1" style={themes["light"]}>
        <SafeAreaProvider>
          <StatusBar
            style={"dark"}
            backgroundColor="transparent"
            translucent
            animated
            networkActivityIndicatorVisible
          />
          <NavigationContainer />
          <FlashMessage
            position="top"
            autoHide
            duration={3000}
            animationDuration={300}
            floating
          />
        </SafeAreaProvider>
      </View>
    </GestureHandlerRootView>
  );
}
