const SUPABASE_URL = 'https://jfpqhklxbnclsmvkaepu.supabase.co';
const SUPABASE_KEY = 'sb_publishable__onEC8lGAVCN6r7-baTaVQ_Y3thH1v-';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

console.log('Supabase connected:', supabaseClient);
