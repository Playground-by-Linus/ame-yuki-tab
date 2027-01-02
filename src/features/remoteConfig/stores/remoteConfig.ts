import { create } from 'zustand'

import { persist } from 'zustand/middleware'
import { RemoteConfig, Tag } from '../types'

type RemoteConfigStore = {
  tags: Tag[]
  hasRemoteConfig: boolean
  setRemoteConfig: (remoteConfig: RemoteConfig) => void
}

export const useRemoteConfigStore = create(
  persist<RemoteConfigStore>(
    (set) => ({
      tags: [
        {
          value: 'javascript',
          label: 'Javascript',
        },
      ],
      hasRemoteConfig: false,
      setRemoteConfig: (remoteConfig: RemoteConfig) =>
        set({
          tags: remoteConfig.tags,
          hasRemoteConfig: true,
        }),
    }),
    {
      name: 'remote_config_storage',
      version: 4,
      migrate: (state: unknown) => {
        const persistedState = state as RemoteConfigStore
        return {
          ...persistedState,
          hasRemoteConfig: true,
        } as RemoteConfigStore
      },
    }
  )
)
