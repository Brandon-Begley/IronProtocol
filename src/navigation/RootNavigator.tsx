import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { HomeScreen } from '../screens/HomeScreen';
import { TRTScreen } from '../screens/TRTScreen';
import { CalculatorScreen } from '../screens/CalculatorScreen';
import { HealthScreen } from '../screens/HealthScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { colors } from '../theme';

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
};

export type HomeTabParamList = {
  Home: undefined;
  Protocols: undefined;
  Calculator: undefined;
  Health: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<HomeTabParamList>();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof MaterialIcons.glyphMap = 'home';

          if (route.name === 'Home') {
            iconName = 'dashboard';
          } else if (route.name === 'Protocols') {
            iconName = 'local-hospital';
          } else if (route.name === 'Calculator') {
            iconName = 'calculate';
          } else if (route.name === 'Health') {
            iconName = 'favorite';
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        headerShown: false,
        tabBarActiveTintColor: colors.blueBright,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: {
          backgroundColor: colors.black,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 66,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Protocols" component={TRTScreen} options={{ title: 'Protocols' }} />
      <Tab.Screen name="Calculator" component={CalculatorScreen} options={{ title: 'Calculator' }} />
      <Tab.Screen name="Health" component={HealthScreen} options={{ title: 'Insights' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeTabs} />
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}
