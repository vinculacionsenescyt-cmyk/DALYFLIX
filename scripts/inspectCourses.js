const supabaseUrl = 'https://iugxnygvzpyamrzpuoiu.supabase.co';
const supabaseKey = 'sb_publishable_W4rrr_1_tirPcdNQuFdB0g_DOgsANqr';

async function inspectCourses() {
  const url = `${supabaseUrl}/rest/v1/courses?select=*`;
  const headers = {
    'apikey': supabaseKey,
    'Authorization': `Bearer ${supabaseKey}`
  };

  try {
    const res = await fetch(url, { headers });
    const data = await res.json();
    console.log('📦 Cursos en Supabase:', data);
  } catch (err) {
    console.error('❌ Error:', err);
  }
}

inspectCourses();
