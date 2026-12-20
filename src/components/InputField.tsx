import type { ComponentProps } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { AppText } from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface InputFieldProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  helper?: string;
  error?: string;
  icon?: IconName;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoFocus?: boolean;
  testID?: string;
  editable?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'done' | 'next' | 'search' | 'send' | 'go';
  minHeight?: number;
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  maxLength,
  helper,
  error,
  icon,
  autoCapitalize = 'sentences',
  autoFocus,
  testID,
  editable = true,
  onSubmitEditing,
  returnKeyType,
  minHeight,
}: InputFieldProps) {
  const { colors, radius } = useTheme();
  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" color={colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.md,
            alignItems: multiline ? 'flex-start' : 'center',
            minHeight: minHeight ?? (multiline ? 96 : 50),
          },
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={18} color={colors.textMuted} style={{ marginTop: multiline ? 15 : 0 }} />
        ) : null}
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline={multiline}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          autoFocus={autoFocus}
          editable={editable}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          selectionColor={colors.accentDeep}
          style={[
            styles.input,
            {
              color: colors.text,
              fontFamily: 'DMSans_400Regular',
              textAlignVertical: multiline ? 'top' : 'center',
              paddingTop: multiline ? 13 : 0,
            },
          ]}
        />
      </View>
      {error ? (
        <AppText variant="caption" color={colors.danger} style={styles.helper}>
          {error}
        </AppText>
      ) : helper ? (
        <AppText variant="caption" color={colors.textMuted} style={styles.helper}>
          {helper}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 7,
  },
  label: {
    marginLeft: 2,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 12,
    minWidth: 0,
  },
  helper: {
    marginLeft: 2,
  },
});
