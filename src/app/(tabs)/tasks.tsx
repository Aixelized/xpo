import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTasks, addTask, toggleTask, deleteTask } from '../../service/supabaseService';


type Task = { id: number; title: string; is_done: boolean };
type Filter = 'all' | 'active' | 'done';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState<boolean | null>(null);

  const load = async () => {
    try {
      setTasks(await getTasks());
      setConnected(true);
    } catch (e: any) {
      setConnected(false);
      Alert.alert('Connection error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onAdd = async () => {
    const text = title.trim();
    if (!text) return;
    try {
      const created = await addTask(text);
      setTasks((prev) => [created, ...prev]);
      setTitle('');
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const onToggle = async (task: Task) => {
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, is_done: !t.is_done } : t));
    try { await toggleTask(task.id, !task.is_done); }
    catch (e: any) { Alert.alert('Error', e.message); load(); }
  };

  const onDelete = async (id: number) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const visible = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.is_done : !t.is_done
  );
  const remaining = tasks.filter((t) => !t.is_done).length;

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.header}>
        <Text style={s.title}>My Tasks</Text>
        <View style={s.statusRow}>
          <View style={[s.dot, { backgroundColor: connected ? '#16a34a' : connected === false ? '#dc2626' : '#9ca3af' }]} />
          <Text style={s.statusText}>
            {connected ? 'Connected to Supabase' : connected === false ? 'Not connected' : 'Connecting...'}
          </Text>
        </View>
        <Text style={s.subtitle}>{remaining} task{remaining === 1 ? '' : 's'} left</Text>
      </View>

      <View style={s.inputRow}>
        <TextInput
          style={s.input}
          placeholder="Add a new task"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={onAdd}
          returnKeyType="done"
        />
        <TouchableOpacity style={s.addBtn} onPress={onAdd}>
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={s.filters}>
        {(['all', 'active', 'done'] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[s.chip, filter === f && s.chipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[s.chipText, filter === f && s.chipTextActive]}>
              {f[0].toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(t) => String(t.id)}
          contentContainerStyle={{ paddingBottom: 110}}
          ListEmptyComponent={<Text style={s.empty}>No tasks here yet.</Text>}
          renderItem={({ item }) => (
            <View style={s.card}>
              <TouchableOpacity style={s.cardLeft} onPress={() => onToggle(item)}>
                <Ionicons
                  name={item.is_done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={item.is_done ? '#16a34a' : '#9ca3af'}
                />
                <Text style={[s.taskText, item.is_done && s.taskDone]}>{item.title}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onDelete(item.id)}>
                <Ionicons name="trash-outline" size={22} color="#dc2626" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: 16, paddingTop: 60 },
  header: { marginBottom: 16 },
  title: { fontSize: 30, fontWeight: '700', color: '#111827' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, color: '#6b7280' },
  subtitle: { fontSize: 15, color: '#6b7280', marginTop: 4 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
  },
  addBtn: {
    backgroundColor: '#4f46e5', borderRadius: 12,
    width: 48, alignItems: 'center', justifyContent: 'center',
  },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e5e7eb' },
  chipActive: { backgroundColor: '#4f46e5' },
  chipText: { color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  taskText: { fontSize: 16, color: '#111827', flexShrink: 1 },
  taskDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 32 },
});