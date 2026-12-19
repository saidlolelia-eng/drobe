import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius } from '../theme';
import type { ChatMessage } from '../types';
import { ASSISTANT_NAME } from '../lib/constants';
import { chatWithDrobey } from '../lib/ai';
import { playDrobeyReply } from '../lib/sounds';
import { AiSetupSheet } from '../components/AiSetupSheet';
import { AppText } from '../components/AppText';
import { InstallButton } from '../components/InstallButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DrobeyMascot } from '../components/DrobeyMascot';
import { SettingsSheet } from '../components/SettingsSheet';

const SUGGESTIONS = [
  'What should I wear today?',
  'What goes with my blue jeans?',
  'Plan an outfit for tomorrow',
  'Something casual for dinner',
];

export function DrobeyScreen() {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();

  const profileName = useAppStore((s) => s.profile.name);
  const chat = useAppStore((s) => s.chat);
  const aiStatus = useAppStore((s) => s.aiStatus);
  const refreshAiStatus = useAppStore((s) => s.refreshAiStatus);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const clearChat = useAppStore((s) => s.clearChat);
  const showToast = useAppStore((s) => s.showToast);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    void refreshAiStatus();
  }, [refreshAiStatus]);

  const configured = aiStatus.configured;
  const statusLabel = configured ? 'AI connected' : aiStatus.reachable ? 'AI not connected' : 'Styling server offline';
  const statusDot = configured ? colors.success : aiStatus.reachable ? colors.warning : colors.danger;

  const visibleMessages = chat.filter((m) => m.tone !== 'setup');
  const welcomeText = `Hi${profileName ? ` ${profileName}` : ''}! I'm ${ASSISTANT_NAME}, your style helper. Ask me what to wear, or what goes with a piece you own.`;

  const send = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    let status = useAppStore.getState().aiStatus;
    if (!status.configured) {
      await refreshAiStatus();
      status = useAppStore.getState().aiStatus;
    }
    if (!status.configured) {
      setSetupOpen(true);
      return;
    }

    setInput('');
    setSending(true);
    addChatMessage('user', text.slice(0, 500));

    const state = useAppStore.getState();
    const history = state.chat
      .filter((m) => m.tone !== 'setup' && m.tone !== 'error')
      .map((m) => ({ role: m.role, content: m.text }));

    try {
      const reply = await chatWithDrobey({
        messages: history,
        items: state.items,
        outfits: state.outfits,
        plans: state.plans,
        outfitHistory: state.outfitHistory,
        profileName: state.profile.name,
      });
      addChatMessage('assistant', reply);
      playDrobeyReply();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `${ASSISTANT_NAME} could not answer right now. Try again.`;
      addChatMessage('assistant', message, 'error');
    } finally {
      setSending(false);
    }
  };

  const pressSuggestion = (text: string) => {
    if (sending) return;
    if (!configured) {
      setSetupOpen(true);
      return;
    }
    void send(text);
  };

  const canSend = configured && !sending && input.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: colors.background }]}>
        <DrobeyMascot size={48} tile tileColor={colors.accentSoft} />
        <View style={{ flex: 1 }}>
          <AppText variant="h2">{ASSISTANT_NAME}</AppText>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusDot }]} />
            <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {statusLabel}
            </AppText>
          </View>
        </View>
        <Pressable
          testID="drobey-ai-setup"
          accessibilityRole="button"
          accessibilityLabel="Connect Drobey AI"
          onPress={() => setSetupOpen(true)}
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: configured ? colors.successSoft : colors.warningSoft, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Ionicons
            name={configured ? 'sparkles' : 'key-outline'}
            size={18}
            color={configured ? colors.success : colors.warning}
          />
        </Pressable>
        <Pressable
          testID="drobey-clear-chat"
          accessibilityRole="button"
          accessibilityLabel="Clear chat"
          onPress={() => setClearConfirm(true)}
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.textSecondary} />
        </Pressable>
        <InstallButton compact />
        <Pressable
          testID="drobey-settings"
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => setSettingsOpen(true)}
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Ionicons name="settings-outline" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>

      {/* AI-off banner */}
      {!configured ? (
        <View style={[styles.banner, { backgroundColor: colors.warningSoft }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <AppText variant="smallMedium">
              {aiStatus.reachable ? 'Drobey AI is not connected' : 'Styling server is offline'}
            </AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              {aiStatus.reachable
                ? 'Chat needs a server-side API key. Add one to turn it on. Your closet, manual tools and local outfit matching still work.'
                : 'Start the Drobe server and add an API key to chat with Drobey. Your closet and manual tools still work.'}
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSetupOpen(true)}
              hitSlop={6}
              style={{ marginTop: 5 }}
            >
              <AppText variant="smallMedium" color={colors.accentDeep}>
                How to connect Drobey AI
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.messages}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {visibleMessages.length === 0 ? (
          <Bubble role="assistant" text={welcomeText} />
        ) : (
          visibleMessages.map((message) => (
            <Bubble key={message.id} role={message.role} text={message.text} tone={message.tone} />
          ))
        )}
        {sending ? <TypingBubble /> : null}
      </ScrollView>

      {/* Composer above bottom nav */}
      <View
        style={[
          styles.composerWrap,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: 76 + Math.max(insets.bottom, 8),
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestions}
          keyboardShouldPersistTaps="handled"
        >
          {SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              testID={`drobey-suggestion-${suggestion}`}
              accessibilityRole="button"
              onPress={() => pressSuggestion(suggestion)}
              disabled={sending}
              style={({ pressed }) => [
                styles.suggestion,
                {
                  backgroundColor: colors.secondaryBg,
                  borderColor: colors.border,
                  opacity: sending ? 0.5 : pressed ? 0.7 : 1,
                },
              ]}
            >
              <AppText variant="caption" color={colors.text} numberOfLines={1}>
                {suggestion}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <View
            style={[
              styles.inputBox,
              { backgroundColor: colors.inputBg, borderColor: colors.border, opacity: configured ? 1 : 0.6 },
            ]}
          >
            <TextInput
              testID="drobey-input"
              value={input}
              onChangeText={setInput}
              placeholder={configured ? `Ask ${ASSISTANT_NAME} anything…` : 'Connect AI to chat with Drobey'}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { color: colors.text }]}
              editable={configured && !sending}
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={() => void send(input)}
              autoCorrect
              selectionColor={colors.accentDeep}
              accessibilityLabel="Message Drobey"
            />
          </View>
          <Pressable
            testID="drobey-send"
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!canSend}
            onPress={() => void send(input)}
            style={({ pressed }) => [
              styles.sendButton,
              {
                backgroundColor: canSend ? colors.primary : colors.secondaryBg,
                opacity: pressed && canSend ? 0.8 : 1,
              },
            ]}
          >
            {sending ? (
              <ActivityIndicator size="small" color={colors.onPrimary} />
            ) : (
              <Ionicons name="arrow-up" size={20} color={canSend ? colors.onPrimary : colors.textMuted} />
            )}
          </Pressable>
        </View>
        {!configured ? (
          <AppText variant="caption" color={colors.textMuted} align="center" style={{ marginTop: 6 }}>
            Drobey does not make up answers when AI is off.
          </AppText>
        ) : null}
      </View>

      <AiSetupSheet visible={setupOpen} onClose={() => setSetupOpen(false)} />
      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenAiSetup={() => {
          setSettingsOpen(false);
          setSetupOpen(true);
        }}
      />
      <ConfirmDialog
        visible={clearConfirm}
        title="Clear this chat?"
        message="This removes your chat with Drobey from this device. Your closet, outfits and plans stay."
        confirmLabel="Clear chat"
        icon="chatbubble-ellipses-outline"
        onConfirm={() => {
          clearChat();
          setClearConfirm(false);
          showToast('Chat cleared.', 'default');
        }}
        onCancel={() => setClearConfirm(false)}
      />
    </KeyboardAvoidingView>
  );
}

function Bubble({ role, text, tone }: { role: ChatMessage['role']; text: string; tone?: ChatMessage['tone'] }) {
  const { colors } = useTheme();
  const isUser = role === 'user';
  const isError = tone === 'error';

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={[styles.userBubble, { backgroundColor: colors.primary }]}>
          <AppText variant="body" color={colors.onPrimary}>
            {text}
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.assistantRow}>
      <DrobeyMascot size={32} tile tileColor={colors.accentSoft} />
      <View
        style={[
          styles.assistantBubble,
          {
            backgroundColor: isError ? colors.dangerSoft : colors.secondaryBg,
            borderColor: isError ? colors.danger : colors.border,
          },
        ]}
      >
        {isError ? (
          <View style={styles.errorHead}>
            <Ionicons name="alert-circle-outline" size={15} color={colors.danger} />
            <AppText variant="caption" color={colors.danger}>
              Couldn&apos;t send
            </AppText>
          </View>
        ) : null}
        <AppText variant="body" color={colors.text}>
          {text}
        </AppText>
      </View>
    </View>
  );
}

function TypingBubble() {
  const { colors } = useTheme();
  return (
    <View style={styles.assistantRow}>
      <DrobeyMascot size={32} tile tileColor={colors.accentSoft} />
      <View style={[styles.assistantBubble, styles.typing, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
        <ActivityIndicator size="small" color={colors.accentDeep} />
        <AppText variant="small" color={colors.textSecondary}>
          Drobey is thinking…
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 18,
    padding: 13,
    marginHorizontal: 20,
    marginBottom: 6,
  },
  messages: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
    flexGrow: 1,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    maxWidth: '82%',
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  assistantRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingRight: 28,
  },
  assistantBubble: {
    flexShrink: 1,
    maxWidth: '86%',
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  errorHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  composerWrap: {
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 14,
  },
  suggestions: {
    gap: 8,
    paddingRight: 14,
    paddingBottom: 8,
  },
  suggestion: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputBox: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 10,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
