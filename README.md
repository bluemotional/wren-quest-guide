# Wren

Wren is an English-speaking quest guide for WoW Forever. When you can’t find an NPC, ask “Where is Deputy Willem?” and listen to the directions while you keep playing. Wren covers 30 quests for Alliance Human characters in Northshire, levels 1–6. You can ask about any of them in any order.

**[Try Wren](https://wren-quest-guide.vercel.app)**

Choose **Start voice**, allow microphone access, and switch back to the game. You can interrupt Wren mid-answer or follow up with “Where do I turn that in?” Choose **Type instead** to start without a microphone. Both modes give you spoken answers and a live transcript.

## How it works

| Technology | What it does in Wren |
| --- | --- |
| Next.js, React, TypeScript and the Web Audio API | The web app captures the player’s microphone, accepts typed questions, plays replies and displays the conversation. |
| Supabase Database and Edge Functions | Postgres stores the Northshire quest notes in `guide_chapters`. At the start of each production call, the `guide-context` Edge Function reads the published chapter under row-level security and returns the notes that ground Wren’s answers. |
| Agora Conversational AI Engine | Deepgram Nova-3 transcribes speech, OpenAI GPT-4o mini answers using the quest notes, and MiniMax speaks the reply with its English Calm Woman voice. Agora handles turn-taking and interruptions. |
| Vercel, Node.js and WebSockets | A server-side relay runs Agora RTC and RTM in a private Chromium session. The player’s browser exchanges audio and text with Wren over one WebSocket. The Agora App ID and certificate stay on the server. |

## Run locally

Use Node.js 24 and pnpm. Enable Conversational AI and RTM in your Agora project. Create a local `.env.local` file with your own server-side configuration:

```dotenv
AGORA_APP_ID=your_app_id
NEXT_AGORA_APP_CERTIFICATE=your_app_certificate
```

The relay uses Chrome or Chromium. On macOS it detects Chrome in the standard Applications folder. For another installation, set `CHROMIUM_PATH` to the browser executable.

```sh
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Local development uses the bundled quest notes when both Supabase variables are omitted.

### Connect your own Supabase project

Run these commands from the repository root to create the guide table, seed the chapter and deploy its read-only Edge Function:

```sh
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy guide-context
```

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the server environment, then restart Wren. Production requires both. To check a build, run `pnpm typecheck`, `pnpm lint` and `pnpm build`.

## Roadmap

- **Next release · In-game overlay.** Type a quest question in a floating window over WoW while the game stays on screen.
- **Following release · Desktop hardware.** Press a physical button on your desk to start a voice conversation with Wren.

## Credits and licenses

The quest data is adapted from RestedXP’s **free English Northshire guide**. The adapted data uses **CC BY-NC-SA 4.0** (Attribution–NonCommercial–ShareAlike). [Source and adaptation notes](licenses/Guide-data.md)

The Agora quickstart code used by Wren is licensed under the [MIT License](licenses/Agora-quickstart.txt).
