import type { Task, TaskUpdates } from '../../types/task';

export const FETCH_TASKS_REQUEST = 'tasks/FETCH_TASKS_REQUEST';
export const FETCH_TASKS_SUCCESS = 'tasks/FETCH_TASKS_SUCCESS';
export const FETCH_TASKS_FAILURE = 'tasks/FETCH_TASKS_FAILURE';
export const CREATE_TASK_REQUEST = 'tasks/CREATE_TASK_REQUEST';
export const CREATE_TASK_SUCCESS = 'tasks/CREATE_TASK_SUCCESS';
export const CREATE_TASK_FAILURE = 'tasks/CREATE_TASK_FAILURE';
export const UPDATE_TASK_REQUEST = 'tasks/UPDATE_TASK_REQUEST';
export const UPDATE_TASK_SUCCESS = 'tasks/UPDATE_TASK_SUCCESS';
export const UPDATE_TASK_FAILURE = 'tasks/UPDATE_TASK_FAILURE';
export const DELETE_TASK_REQUEST = 'tasks/DELETE_TASK_REQUEST';
export const DELETE_TASK_SUCCESS = 'tasks/DELETE_TASK_SUCCESS';
export const DELETE_TASK_FAILURE = 'tasks/DELETE_TASK_FAILURE';

export const fetchTasksRequest = () => ({ type: FETCH_TASKS_REQUEST } as const);
export const fetchTasksSuccess = (tasks: Task[]) => ({ type: FETCH_TASKS_SUCCESS, payload: tasks } as const);
export const fetchTasksFailure = (error: string) => ({ type: FETCH_TASKS_FAILURE, payload: error } as const);
export const createTaskRequest = (title: string) => ({ type: CREATE_TASK_REQUEST, payload: title } as const);
export const createTaskSuccess = (task: Task) => ({ type: CREATE_TASK_SUCCESS, payload: task } as const);
export const createTaskFailure = (error: string) => ({ type: CREATE_TASK_FAILURE, payload: error } as const);
export const updateTaskRequest = (id: number, updates: TaskUpdates) => ({
  type: UPDATE_TASK_REQUEST,
  payload: { id, updates },
} as const);
export const updateTaskSuccess = (task: Task) => ({ type: UPDATE_TASK_SUCCESS, payload: task } as const);
export const updateTaskFailure = (error: string) => ({ type: UPDATE_TASK_FAILURE, payload: error } as const);
export const deleteTaskRequest = (id: number) => ({ type: DELETE_TASK_REQUEST, payload: id } as const);
export const deleteTaskSuccess = (id: number) => ({ type: DELETE_TASK_SUCCESS, payload: id } as const);
export const deleteTaskFailure = (error: string) => ({ type: DELETE_TASK_FAILURE, payload: error } as const);

export type TaskAction =
  | ReturnType<typeof fetchTasksRequest>
  | ReturnType<typeof fetchTasksSuccess>
  | ReturnType<typeof fetchTasksFailure>
  | ReturnType<typeof createTaskRequest>
  | ReturnType<typeof createTaskSuccess>
  | ReturnType<typeof createTaskFailure>
  | ReturnType<typeof updateTaskRequest>
  | ReturnType<typeof updateTaskSuccess>
  | ReturnType<typeof updateTaskFailure>
  | ReturnType<typeof deleteTaskRequest>
  | ReturnType<typeof deleteTaskSuccess>
  | ReturnType<typeof deleteTaskFailure>;
