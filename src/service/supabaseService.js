import { supabase } from '../lib/supabase';

export const getTasks = async () => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const addTask = async (title) => {
  const { data, error } = await supabase
    .from('tasks')
    .insert([{ title }])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const toggleTask = async (id, is_done) => {
  const { error } = await supabase
    .from('tasks')
    .update({ is_done })
    .eq('id', id);
  if (error) throw error;
};

export const deleteTask = async (id) => {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
};