export type Task = {
  id: number;
  title: string;
  is_done: boolean;
  created_at: string;
};

export type TaskUpdates = Partial<Pick<Task, 'title' | 'is_done'>>;
