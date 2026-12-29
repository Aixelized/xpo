import { isAxiosError } from 'axios';
import { all, call, fork, put, takeEvery, takeLatest } from 'redux-saga/effects';
import type { SagaIterator } from 'redux-saga';
import {
  CREATE_TASK_REQUEST,
  DELETE_TASK_REQUEST,
  FETCH_TASKS_REQUEST,
  UPDATE_TASK_REQUEST,
  createTaskFailure,
  createTaskRequest,
  createTaskSuccess,
  deleteTaskFailure,
  deleteTaskRequest,
  deleteTaskSuccess,
  fetchTasksFailure,
  fetchTasksSuccess,
  updateTaskFailure,
  updateTaskRequest,
  updateTaskSuccess,
} from '../actions/taskActions';
import { addTask, deleteTask, getTasks, updateTask } from '../../service/supabaseService';

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (typeof responseData === 'object' && responseData !== null && 'message' in responseData) {
      const { message } = responseData;
      if (typeof message === 'string') {
        return message;
      }
    }
    return error.message;
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

function* fetchTasksWorker(): SagaIterator {
  try {
    const tasks = yield call(getTasks);
    yield put(fetchTasksSuccess(tasks));
  } catch (error: unknown) {
    yield put(fetchTasksFailure(getErrorMessage(error)));
  }
}

function* createTaskWorker(action: ReturnType<typeof createTaskRequest>): SagaIterator {
  try {
    const task = yield call(addTask, action.payload);
    yield put(createTaskSuccess(task));
  } catch (error: unknown) {
    yield put(createTaskFailure(getErrorMessage(error)));
  }
}

function* updateTaskWorker(action: ReturnType<typeof updateTaskRequest>): SagaIterator {
  try {
    const task = yield call(updateTask, action.payload.id, action.payload.updates);
    yield put(updateTaskSuccess(task));
  } catch (error: unknown) {
    yield put(updateTaskFailure(getErrorMessage(error)));
  }
}

function* deleteTaskWorker(action: ReturnType<typeof deleteTaskRequest>): SagaIterator {
  try {
    yield call(deleteTask, action.payload);
    yield put(deleteTaskSuccess(action.payload));
  } catch (error: unknown) {
    yield put(deleteTaskFailure(getErrorMessage(error)));
  }
}

function* watchFetchTasks(): SagaIterator {
  yield takeLatest(FETCH_TASKS_REQUEST, fetchTasksWorker);
}

function* watchCreateTask(): SagaIterator {
  yield takeEvery(CREATE_TASK_REQUEST, createTaskWorker);
}

function* watchUpdateTask(): SagaIterator {
  yield takeEvery(UPDATE_TASK_REQUEST, updateTaskWorker);
}

function* watchDeleteTask(): SagaIterator {
  yield takeEvery(DELETE_TASK_REQUEST, deleteTaskWorker);
}

export function* taskSaga(): SagaIterator {
  yield all([
    fork(watchFetchTasks),
    fork(watchCreateTask),
    fork(watchUpdateTask),
    fork(watchDeleteTask),
  ]);
}
