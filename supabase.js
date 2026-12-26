import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://wpminudsxopchxghauau.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Gi5Gc9cwklTVCnRTwh8ncw_ljvuDYnT";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
});
