Deno.serve(async (request) => {
  if (request.method !== 'GET') return new Response(null, {status: 405});
  const key = Deno.env.get('SUPABASE_ANON_KEY')!;
  const response = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/guide_chapters?slug=eq.forever-human-northshire-en&select=content', {
    headers: {apikey: key, Authorization: 'Bearer ' + key},
  });
  if (!response.ok) return Response.json({error:'Guide database unavailable'}, {status:503});
  const [row] = await response.json();
  return row ? Response.json(row.content) : Response.json({error:'Chapter missing'}, {status:404});
});
