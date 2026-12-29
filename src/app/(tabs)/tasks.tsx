import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator,
  KeyboardAvoidingView, Platform, StyleSheet, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchTasksRequest,
  updateTaskRequest,
} from '../../store/actions/taskActions';
import type { Task } from '../../types/task';
type Filter = 'all' | 'active' | 'done';

export default function Tasks() {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, loading, error, connected } = useSelector((state: RootState) => state);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchTasksRequest());
  }, [dispatch]);

  const onAdd = () => {
    const text = title.trim();
    if (!text) {
      setValidationError('Enter a task title before adding it.');
      return;
    }
    setValidationError(null);
    dispatch(createTaskRequest(text));
    setTitle('');
  };

  const onToggle = (task: Task) => {
    dispatch(updateTaskRequest(task.id, { is_done: !task.is_done }));
  };

  const onSaveEdit = () => {
    const text = editTitle.trim();
    if (!text) {
      setValidationError('Task title cannot be empty.');
      return;
    }
    if (editingTask) {
      dispatch(updateTaskRequest(editingTask.id, { title: text }));
    }
    setValidationError(null);
    setEditingTask(null);
  };

  const onConfirmDelete = () => {
    if (deletingTask) {
      dispatch(deleteTaskRequest(deletingTask.id));
    }
    setDeletingTask(null);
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
            {connected ? 'Connected to Supabase' : connected === false ? 'Request failed' : 'Connecting...'}
          </Text>
        </View>
        <Text style={s.subtitle}>{remaining} task{remaining === 1 ? '' : 's'} left</Text>
      </View>

      <View style={s.inputRow}>
        <TextInput
          style={s.input}
          placeholder="Add a new task"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            setValidationError(null);
          }}
          onSubmitEditing={onAdd}
          returnKeyType="done"
          accessibilityLabel="New task title"
        />
        <TouchableOpacity style={s.addBtn} onPress={onAdd} accessibilityLabel="Add task">
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      </View>
      {validationError && <Text style={s.validationError}>{validationError}</Text>}
      {error && <Text style={s.error}>{error}</Text>}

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

      {loading && tasks.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(t) => String(t.id)}
          contentContainerStyle={{ paddingBottom: 110 }}
          ListEmptyComponent={<Text style={s.empty}>{error ? 'Tasks could not be loaded.' : 'No tasks here yet.'}</Text>}
          renderItem={({ item }) => (
            <View style={s.card}>
              <TouchableOpacity style={s.cardLeft} onPress={() => onToggle(item)} accessibilityLabel={`Mark ${item.title} ${item.is_done ? 'active' : 'done'}`}>
                <Ionicons
                  name={item.is_done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={item.is_done ? '#16a34a' : '#9ca3af'}
                />
                <Text style={[s.taskText, item.is_done && s.taskDone]}>{item.title}</Text>
              </TouchableOpacity>
              <View style={s.actions}>
                <TouchableOpacity
                  onPress={() => {
                    setEditingTask(item);
                    setEditTitle(item.title);
                    setValidationError(null);
                  }}
                  accessibilityLabel={`Edit ${item.title}`}
                >
                  <Ionicons name="create-outline" size={22} color="#4f46e5" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setDeletingTask(item)} accessibilityLabel={`Delete ${item.title}`}>
                  <Ionicons name="trash-outline" size={22} color="#dc2626" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
      {loading && tasks.length > 0 && <ActivityIndicator style={s.refreshing} />}

      <Modal visible={editingTask !== null} transparent animationType="fade" onRequestClose={() => setEditingTask(null)}>
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Edit task</Text>
            <TextInput
              style={[s.input, s.editInput]}
              value={editTitle}
              onChangeText={(text) => {
                setEditTitle(text);
                setValidationError(null);
              }}
              autoFocus
              accessibilityLabel="Edit task title"
            />
            <View style={s.modalActions}>
              <TouchableOpacity onPress={() => setEditingTask(null)} style={s.secondaryBtn}>
                <Text style={s.secondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSaveEdit} style={s.addBtn}>
                <Text style={s.confirmText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={deletingTask !== null} transparent animationType="fade" onRequestClose={() => setDeletingTask(null)}>
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Delete task?</Text>
            <Text style={s.confirmMessage}>This will permanently remove “{deletingTask?.title}”.</Text>
            <View style={s.modalActions}>
              <TouchableOpacity onPress={() => setDeletingTask(null)} style={s.secondaryBtn}>
                <Text style={s.secondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onConfirmDelete} style={s.deleteBtn}>
                <Text style={s.confirmText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  validationError: { color: '#b45309', marginBottom: 8 },
  error: { color: '#b91c1c', marginBottom: 8 },
  input: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
  },
  editInput: { flex: 0 },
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
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: 12 },
  taskText: { fontSize: 16, color: '#111827', flexShrink: 1 },
  taskDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 32 },
  refreshing: { marginTop: 8 },
  modalBackdrop: { flex: 1, backgroundColor: '#00000066', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 12 },
  confirmMessage: { fontSize: 15, color: '#4b5563', marginBottom: 20 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 16 },
  secondaryBtn: { paddingHorizontal: 16, paddingVertical: 12 },
  secondaryBtnText: { color: '#374151', fontWeight: '600' },
  deleteBtn: { backgroundColor: '#dc2626', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 12 },
  confirmText: { color: '#fff', fontWeight: '600' },
});