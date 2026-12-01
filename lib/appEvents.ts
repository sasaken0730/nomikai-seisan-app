import { Platform } from 'react-native'
import Constants from 'expo-constants'
import { supabase } from './supabase'
import { getDeviceId } from './deviceId'

/**
 * アプリ内の操作を記録する。Supabase に行が残らない操作（コピーなど）が
 * 実際に使われているかを知るためのもの。
 *
 * 記録に失敗してもユーザーの操作は止めない。計測のために
 * コピーが失敗したら本末転倒なので、例外は握りつぶす。
 */
export type AppEventName = 'copy_result' | 'copy_table'

export function logAppEvent(event: AppEventName, detail?: Record<string, unknown>): void {
  void (async () => {
    try {
      await supabase.from('nomikai_seisan_app_events').insert({
        device_id: await getDeviceId(),
        event,
        detail: detail ?? null,
        app_version: Constants.expoConfig?.version ?? null,
        platform: Platform.OS,
      })
    } catch {
      // 握りつぶす
    }
  })()
}
