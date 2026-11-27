import { StyleSheet, Text, View } from 'react-native';
import Screen, { screenStyles as shared } from '../../components/Screen';
import { LEGAL_SECTIONS, TERMS_UPDATED_AT } from '../../legal/terms';
import { colors, spacing } from '../../theme/tokens';

type TermsScreenProps = { onBack: () => void };

export default function TermsScreen({ onBack }: TermsScreenProps) {
  return (
    <Screen onBack={onBack} title="Termos e privacidade">
      <Text style={styles.updated}>Atualizado em {TERMS_UPDATED_AT}</Text>
      {LEGAL_SECTIONS.map((section) => (
        <View key={section.title} style={[shared.card, shared.stack]}>
          <Text accessibilityRole="header" style={shared.value}>{section.title}</Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>{paragraph}</Text>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  updated: { color: colors.mutedOnDark, fontSize: 13, marginBottom: spacing.sm },
  paragraph: { color: colors.muted, fontSize: 15, lineHeight: 22 },
});
