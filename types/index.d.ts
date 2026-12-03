declare module 'claude-code' {
  interface PluginState {
    noel: {
      /** Số lần ông già Noel đã bay; 0 = không bay. Mỗi lần trả lời xong tăng lên để cảnh vẽ lại. */
      santa: number
    }
  }
}

export type SantaRun = number
