import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme/tokens';

/** Campos que não são e-mail, senha ou nome do cadastro: sem autopreenchimento, para o iOS não pintar o fundo de amarelo (texto claro fica ilegível). */
export const NO_AUTOFILL = { autoComplete: 'off', importantForAutofill: 'no', textContentType: 'none' } as const;

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string;
  touched?: boolean;
};

export default function FormField({ label, error, touched, onBlur, onFocus, style, ...inputProps }: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const showError = Boolean(touched && error);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.placeholderOnLight}
        {...inputProps}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        style={[styles.input, focused ? styles.focused : undefined, showError ? styles.invalid : undefined, style]}
      />
      {showError ? <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.surface, fontSize: typography.size.label, fontWeight: typography.weight.bold, marginBottom: spacing.sm },
  input: { backgroundColor: colors.fieldSurface, borderColor: colors.fieldBorder, borderRadius: radii.control, borderWidth: 1, color: colors.navy, fontSize: typography.size.body, minHeight: 52, paddingHorizontal: spacing.md },
  focused: { borderColor: colors.primary, borderWidth: 3 },
  invalid: { borderColor: colors.danger, borderWidth: 2 },
  error: { color: colors.expenseOnDark, fontSize: typography.size.caption, marginTop: 6 },
});
