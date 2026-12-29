import { supabaseApi } from '../lib/axios';

export const getTasks = async () => {
  const { data } = await supabaseApi.get('/tasks', {
    params: { select: '*', order: 'created_at.desc' },
  });
  return data;
};

export const addTask = async (title) => {
  const { data } = await supabaseApi.post(
    '/tasks',
    { title },
    { headers: { Prefer: 'return=representation' } }
  );
  const createdTask = data[0];
  if (!createdTask) {
    throw new Error('Supabase did not return the created task.');
  }
  return createdTask;
};

export const updateTask = async (id, updates) => {
  const { data } = await supabaseApi.patch(
    '/tasks',
    updates,
    {
      params: { id: `eq.${id}` },
      headers: { Prefer: 'return=representation' },
    }
  );
  const updatedTask = data[0];
  if (!updatedTask) {
    throw new Error('Task was not updated; it may no longer exist or access was denied.');
  }
  return updatedTask;
};

export const toggleTask = async (id, is_done) => {
  return updateTask(id, { is_done });
};

export const deleteTask = async (id) => {
  const { data } = await supabaseApi.delete('/tasks', {
    params: { id: `eq.${id}` },
    headers: { Prefer: 'return=representation' },
  });
  if (!data[0]) {
    throw new Error('Task was not deleted; it may no longer exist or access was denied.');
  }
  return data[0];
};