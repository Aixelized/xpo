import type { Reducer } from 'redux';
import {
  CREATE_TASK_FAILURE,
  CREATE_TASK_REQUEST,
  CREATE_TASK_SUCCESS,
  DELETE_TASK_FAILURE,
  DELETE_TASK_REQUEST,
  DELETE_TASK_SUCCESS,
  FETCH_TASKS_FAILURE,
  FETCH_TASKS_REQUEST,
  FETCH_TASKS_SUCCESS,
  UPDATE_TASK_FAILURE,
  UPDATE_TASK_REQUEST,
  UPDATE_TASK_SUCCESS,
  type TaskAction,
} from '../actions/taskActions';
import type { Task } from '../../types/task';

export type TaskState = {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  connected: boolean | null;
};

export const initialTaskState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
  connected: null,
};

export const taskReducer: Reducer<TaskState, TaskAction> = (state = initialTaskState, action) => {
  switch (action.type) {
    case FETCH_TASKS_REQUEST:
    case CREATE_TASK_REQUEST:
    case UPDATE_TASK_REQUEST:
    case DELETE_TASK_REQUEST:
      return { ...state, loading: true, error: null };
    case FETCH_TASKS_SUCCESS:
      return { ...state, tasks: action.payload, loading: false, error: null, connected: true };
    case CREATE_TASK_SUCCESS:
      return {
        ...state,
        tasks: [action.payload, ...state.tasks],
        loading: false,
        error: null,
        connected: true,
      };
    case UPDATE_TASK_SUCCESS:
      return {
        ...state,
        tasks: state.tasks.map((task) => task.id === action.payload.id ? action.payload : task),
        loading: false,
        error: null,
        connected: true,
      };
    case DELETE_TASK_SUCCESS:
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
        loading: false,
        error: null,
        connected: true,
      };
    case FETCH_TASKS_FAILURE:
    case CREATE_TASK_FAILURE:
    case UPDATE_TASK_FAILURE:
    case DELETE_TASK_FAILURE:
      return { ...state, loading: false, error: action.payload, connected: false };
    default:
      return state;
  }
};
