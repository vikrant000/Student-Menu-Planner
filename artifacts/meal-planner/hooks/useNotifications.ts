import * as Notifications from "expo-notifications";
import { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const NOTIF_ENABLED_KEY = "notifications_enabled";
const NOTIF_CHANNEL_ID = "meal-reminders";

async function setupChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(NOTIF_CHANNEL_ID, {
      name: "Meal Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#4a7c59",
    });
  }
}

async function scheduleMealReminder() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Plan your meals 🥗",
      body: "Don't forget to check your FreshWeek meal plan for today!",
      data: { screen: "plan" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });
}

export function useNotifications() {
  const [enabled, setEnabled] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>("undetermined");

  useEffect(() => {
    (async () => {
      await setupChannel();
      const stored = await AsyncStorage.getItem(NOTIF_ENABLED_KEY);
      if (stored === "true") {
        const { status } = await Notifications.getPermissionsAsync();
        if (status === "granted") {
          setEnabled(true);
          setPermissionStatus(status);
        } else {
          await AsyncStorage.removeItem(NOTIF_ENABLED_KEY);
        }
      } else {
        const { status } = await Notifications.getPermissionsAsync();
        setPermissionStatus(status);
      }
    })();
  }, []);

  const enable = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === "web") return false;

    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      const result = await Notifications.requestPermissionsAsync();
      status = result.status;
    }

    setPermissionStatus(status);

    if (status !== "granted") return false;

    await scheduleMealReminder();
    await AsyncStorage.setItem(NOTIF_ENABLED_KEY, "true");
    setEnabled(true);
    return true;
  }, []);

  const disable = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await AsyncStorage.removeItem(NOTIF_ENABLED_KEY);
    setEnabled(false);
  }, []);

  const toggle = useCallback(async () => {
    if (enabled) {
      await disable();
    } else {
      await enable();
    }
  }, [enabled, enable, disable]);

  return { enabled, permissionStatus, toggle, enable, disable };
}
