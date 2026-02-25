declare module 'react-native-svg' {
  import * as React from 'react';
  import { ViewProps } from 'react-native';

  export type SvgProps = ViewProps & {
    width?: number | string;
    height?: number | string;
  };

  export type PathProps = {
    d?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeLinecap?: 'round' | 'butt' | 'square';
    fill?: string;
    strokeDasharray?: string;
    strokeDashoffset?: number;
  };

  const Svg: React.ComponentType<SvgProps>;
  const Path: React.ComponentType<PathProps>;

  export { Path };
  export default Svg;
}
