# Wren

An English hands-free quest companion for WoW Forever, Alliance Human levels 1–6. Start voice, allow microphone access, and leave the desktop tab open. Interrupt or ask follow-up questions naturally. Choose **Type instead** to start without microphone access, or type during a voice call. Wren replies aloud and in the transcript. The 30 quest entries are references rather than a prescribed route.

## Run locally

Use Node 22+ and pnpm. Run `pnpm install` then `pnpm dev`. Set NEXT_PUBLIC_AGORA_APP_ID and NEXT_AGORA_APP_CERTIFICATE in .env.local or use Agora CLI quickstart env write with the Next.js template. The Agora project needs ConvoAI and RTM. The server-only certificate must stay out of Git and the client bundle.

## Connect Supabase

In your selected competition project, apply the two migrations in order and deploy the public, read-only guide-context function. With the Supabase CLI: `supabase link --project-ref YOUR_REF`, `supabase db push`, then `supabase functions deploy guide-context`. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to the Next.js server environment and restart. This calls the deployed Edge Function, which selects the published chapter from Postgres using RLS. Production requires this connection; development alone can use the bundled snapshot if neither variable is set.

## Verification

Run `pnpm typecheck`, `pnpm lint`, and `pnpm build`. Open the site using HTTPS or localhost. Start voice, switch to another tab, ask “Where is Deputy Willem?”, then interrupt with “Who takes A Threat Within?” End the call on return.

## Credits

The Agora voice session flow is adapted from the MIT-licensed AgoraIO-Conversational-AI/agent-quickstart-nextjs official example at commit 24374411cdd809701e2a39466f4f97d52e23f173. See licenses/Agora-quickstart.txt. Free guide data and its adaptations are CC BY-NC-SA 4.0; see licenses/Guide-data.md and /sources. Regenerate the data with python3 scripts/import-northshire.py.
