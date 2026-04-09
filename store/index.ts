import { configureStore } from '@reduxjs/toolkit'
import { geoApi } from './api/geoApi'

export const store = configureStore({
  reducer: {
    [geoApi.reducerPath]: geoApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(geoApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
