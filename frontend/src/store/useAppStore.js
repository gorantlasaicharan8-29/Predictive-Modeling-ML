import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAppStore = create(
  persist(
    (set, get) => ({
      // Theme
      darkMode: true,
      toggleDarkMode: () => {
        const next = !get().darkMode
        set({ darkMode: next })
        document.documentElement.classList.toggle('dark', next)
      },

      // Dataset state
      dataset: null,
      preview: [],
      isUploaded: false,

      setDataset: (info, preview) => set({
        dataset: info,
        preview,
        isUploaded: true,
      }),

      clearDataset: () => set({
        dataset: null,
        preview: [],
        isUploaded: false,
        targetColumn: null,
        featureColumns: [],
        taskType: null,
        trainedModels: [],
        splitInfo: null,
        selectedModel: null,
      }),

      // Feature selection
      targetColumn: null,
      featureColumns: [],
      taskType: null,

      setFeatures: (target, features, taskType) => set({
        targetColumn: target,
        featureColumns: features,
        taskType,
      }),

      // Split info
      splitInfo: null,
      setSplitInfo: (info) => set({ splitInfo: info }),

      // Trained models list
      trainedModels: [],
      addTrainedModel: (name) => set(s => ({
        trainedModels: s.trainedModels.includes(name) ? s.trainedModels : [...s.trainedModels, name]
      })),

      // Currently selected model
      selectedModel: null,
      setSelectedModel: (name) => set({ selectedModel: name }),

      // Preprocessing log
      preprocessingLog: [],
      setPreprocessingLog: (log) => set({ preprocessingLog: log }),

      // Sidebar
      sidebarCollapsed: false,
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    {
      name: 'ml-platform-storage', // name of the item in the storage (must be unique)
      partialize: (state) => ({
        // We persist almost everything except for huge previews if they were large,
        // but 10 rows is small. We'll persist everything relevant.
        darkMode: state.darkMode,
        dataset: state.dataset,
        preview: state.preview,
        isUploaded: state.isUploaded,
        targetColumn: state.targetColumn,
        featureColumns: state.featureColumns,
        taskType: state.taskType,
        splitInfo: state.splitInfo,
        trainedModels: state.trainedModels,
        selectedModel: state.selectedModel,
        preprocessingLog: state.preprocessingLog,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
)

export default useAppStore
