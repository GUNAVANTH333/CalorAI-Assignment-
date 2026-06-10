import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import GlassTabBar from '../components/GlassTabBar';
import IntroScreen from '../screens/IntroScreen';
import ResultsScreen from '../screens/ResultsScreen';
import SwipeScreen from '../screens/SwipeScreen';

export type RootTabParamList = {
  Home: undefined;
  Swipe: undefined;
  Results: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // The glass bar floats over content; screens add their own bottom padding.
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tab.Screen name="Home" component={IntroScreen} />
      <Tab.Screen name="Swipe" component={SwipeScreen} />
      <Tab.Screen name="Results" component={ResultsScreen} />
    </Tab.Navigator>
  );
}
