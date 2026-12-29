import { applyMiddleware, legacy_createStore as createStore } from 'redux';
import { default as createSagaMiddleware } from 'redux-saga';
import { taskReducer } from './reducers/taskReducer';
import { taskSaga } from './sagas/taskSagas';

const sagaMiddleware = createSagaMiddleware();

export const store = createStore(taskReducer, applyMiddleware(sagaMiddleware));
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

sagaMiddleware.run(taskSaga);
