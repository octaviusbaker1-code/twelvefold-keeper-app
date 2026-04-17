import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://yhmhytlqikypzmsbmxww.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlobWh5dGxxaWt5cHptc2JteHd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzOTI1MDAsImV4cCI6MjA5MTk2ODUwMH0._ggrKtNoab44Fwuya3U5__7bD__O7o8jQ38dgRVacOU"
);
