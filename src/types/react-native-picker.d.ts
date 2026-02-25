declare module '@react-native-picker/picker' {
  import * as React from 'react';
  import { StyleProp, TextStyle, ViewStyle } from 'react-native';

  export type PickerProps<T> = {
    selectedValue?: T;
    onValueChange?: (itemValue: T, itemIndex: number) => void;
    style?: StyleProp<ViewStyle>;
    itemStyle?: StyleProp<TextStyle>;
    children?: React.ReactNode;
  };

  export type PickerItemProps<T> = {
    label: string;
    value: T;
  };

  export class Picker<T> extends React.Component<PickerProps<T>> {
    static Item: React.ComponentType<PickerItemProps<T>>;
  }
}
