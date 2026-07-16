const supabaseUrl = 'https://iugxnygvzpyamrzpuoiu.supabase.co';
const supabaseKey = 'sb_publishable_W4rrr_1_tirPcdNQuFdB0g_DOgsANqr';

async function inspectDb() {
  const catUrl = `${supabaseUrl}/rest/v1/categories?select=*`;
  const courseUrl = `${supabaseUrl}/rest/v1/courses?select=*`;
  const headers = {
    'apikey': supabaseKey,
    'Authorization': `Bearer ${supabaseKey}`
  };

  try {
    const catRes = await fetch(catUrl, { headers });
    const cats = await catRes.json();
    console.log('📂 Categorías en Supabase:', cats);

    const courseRes = await fetch(courseUrl, { headers });
    const courses = await courseRes.json();
    console.log('📚 Cursos en Supabase:', courses.map(c => ({ id: c.id, title: c.title, category_id: c.category_id, status: c.status })));
  } catch (err) {
    console.error('❌ Error:', err);
  }
}

inspectDb();
