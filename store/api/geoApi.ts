import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { FullAuditResult, AuditRequest, HistoryItem } from '@/types'

export const geoApi = createApi({
  reducerPath: 'geoApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/' }),
  tagTypes: ['History'],
  endpoints: (builder) => ({
    /**
     * Run a full GEO audit (POST /api/audit).
     * Invalidates the History cache so the sidebar refreshes automatically.
     */
    runAudit: builder.mutation<FullAuditResult, AuditRequest>({
      query: (body) => ({
        url: 'audit',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['History'],
    }),

    /**
     * Fetch audit history (GET /api/history).
     * Cached — refetches whenever invalidated by runAudit.
     */
    getHistory: builder.query<HistoryItem[], { limit?: number } | void>({
      query: (args) => {
        const limit = args?.limit ?? 20
        return `history?limit=${limit}`
      },
      providesTags: ['History'],
    }),
  }),
})

export const { useRunAuditMutation, useGetHistoryQuery } = geoApi
