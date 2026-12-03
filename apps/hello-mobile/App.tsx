import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { HelloResponse, Message, MessageListResponse } from '@forge/contracts';

const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3001').replace(/\/$/, '');
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${apiUrl}${path}`, { ...init, signal: controller.signal });
    if (!response.ok) throw new Error(`请求失败（${response.status}），请检查 API、数据库及迁移。`);
    return response.json() as Promise<T>;
  } finally { clearTimeout(timer); }
}

export default function App() {
  const [hello, setHello] = useState<HelloResponse>();
  const [notice, setNotice] = useState('点击连接后端，验证 App 与 API 的通信。');
  const [text, setText] = useState('Hello from Android');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); }
    catch (error) { setNotice(error instanceof Error ? error.message : '连接失败，请检查网络与 API 地址。'); }
    finally { setBusy(false); }
  }
  async function connect() {
    await run(async () => { setHello(await request<HelloResponse>('/api/hello')); setNotice('后端连接成功。'); });
  }
  async function loadMessages() {
    await run(async () => { setMessages((await request<MessageListResponse>('/api/messages')).messages); setNotice('已从 PostgreSQL 读取记录。'); });
  }
  async function saveMessage() {
    if (!text.trim()) return;
    await run(async () => {
      await request<Message>('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: text.trim() }) });
      setMessages((await request<MessageListResponse>('/api/messages')).messages);
      setNotice('问候已保存到 PostgreSQL。');
    });
  }
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
        <Text style={styles.brand}>forge / hello</Text><Text style={styles.eyebrow}>APP · EXPO + TYPESCRIPT</Text>
        <Text style={styles.title}>Hello World<Text style={styles.titleAccent}>.</Text></Text>
        <Text style={styles.description}>从一个想法开始。这是 Forge 的第一个独立 App。</Text>
        <View style={styles.panel}>
          <Text style={styles.heading}>后端连接</Text><Text style={styles.greeting}>{hello?.message ?? '准备就绪'}</Text>
          <Text style={styles.muted}>{hello ? `${hello.service} · ${hello.environment}` : apiUrl}</Text>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void connect()} style={[styles.button, busy && styles.disabled]}><Text style={styles.buttonText}>连接后端</Text></Pressable>
        </View>
        <View style={styles.panel}>
          <Text style={styles.heading}>第一条数据</Text><Text style={styles.muted}>启动 PostgreSQL 并运行迁移后，验证数据读写。</Text>
          <TextInput accessibilityLabel="问候内容" style={styles.input} value={text} onChangeText={setText} maxLength={280} placeholder="写一句问候" placeholderTextColor="#9da8b4" />
          <Pressable accessibilityRole="button" disabled={busy || !text.trim()} onPress={() => void saveMessage()} style={[styles.button, (busy || !text.trim()) && styles.disabled]}><Text style={styles.buttonText}>保存问候</Text></Pressable>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void loadMessages()} style={styles.secondary}><Text style={styles.accent}>读取记录</Text></Pressable>
          {messages.map((message) => <View key={message.id} style={styles.record}><Text style={styles.recordText}>{message.text}</Text><Text style={styles.muted}>{new Date(message.createdAt).toLocaleString()}</Text></View>)}
        </View>
        {busy && <ActivityIndicator color="#b9ed82" />}<Text accessibilityLiveRegion="polite" style={styles.muted}>{notice}</Text>
        <Text style={styles.footer}>一个仓库，多个独立产品。</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#12181e' },
  content: { paddingHorizontal: 24, paddingTop: 72, paddingBottom: 48, gap: 18 },
  brand: { color: '#f3f5f7', fontSize: 26, fontWeight: '700' },
  eyebrow: { color: '#b9ed82', fontSize: 14, letterSpacing: 1, marginTop: 16 },
  title: { color: '#f3f5f7', fontSize: 46, fontWeight: '800', letterSpacing: -2 },
  titleAccent: { color: '#b9ed82' }, accent: { color: '#b9ed82', fontSize: 16 },
  description: { color: '#b3bbc4', fontSize: 18, lineHeight: 28 },
  panel: { padding: 22, borderRadius: 16, backgroundColor: '#1b2229', borderColor: '#343c44', borderWidth: 1, gap: 16 },
  heading: { color: '#f3f5f7', fontSize: 20, fontWeight: '600' },
  greeting: { color: '#f3f5f7', fontSize: 28, fontWeight: '700' },
  muted: { color: '#b3bbc4', fontSize: 16, lineHeight: 24 },
  button: { backgroundColor: '#b9ed82', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#172015', fontSize: 16, fontWeight: '700' }, disabled: { opacity: 0.5 },
  secondary: { padding: 12, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#52606d', borderRadius: 8, padding: 14, color: '#f3f5f7', fontSize: 16 },
  record: { borderTopWidth: 1, borderColor: '#343c44', paddingTop: 12, gap: 4 },
  recordText: { color: '#f3f5f7', fontSize: 16 }, footer: { color: '#9da8b4', fontSize: 14, marginTop: 8 },
});
