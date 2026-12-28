import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

const variants = {
  title: 'text-2xl font-bold text-foreground',
  body: 'text-base text-foreground',
  muted: 'text-sm text-muted-foreground',
  error: 'text-base text-destructive',
} as const;

export interface TextProps extends Omit<RNTextProps, 'className'> {
  variant?: keyof typeof variants;
}

export function Text({ variant = 'body', ...props }: TextProps) {
  return <RNText className={variants[variant]} {...props} />;
}
