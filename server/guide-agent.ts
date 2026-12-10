import { Agent, AgoraClient, Area, DeepgramSTT, ExpiresIn, MiniMaxTTS, OpenAI } from 'agora-agents';
import { loadFieldNotes } from '../lib/field-guide';
import { DEFAULT_AGENT_UID } from '../lib/agora';

const GUIDE_PROMPT = `You are Wren, the English-speaking field scout and voice guide for WoW Forever, Alliance Human, Northshire levels 1–6.
Answer the player's question directly in one or two short spoken sentences, using only the field notes below.
Treat map numbers as percentages on the Elwynn Forest map. Prefer a named landmark plus coordinates.
Never invent a prerequisite, direction, quest progress or location. If the notes don't cover an answer, say so.
Notes are reference facts, not a prescribed route. Never infer progress from your own suggestions.
Remember the player's stated quest and class for this conversation. Ask one clarifying question only when needed.
A condition after << or before a note applies to that step or action. Do not mix class or mode branches.
Never suggest destroying inventory, dying, or changing character settings. Use English NPC and quest names.
For a quest, "who takes it" asks who receives the turn-in. "Who gives it" asks who starts it.
For A Threat Within, pick it up from Deputy Willem outside Northshire Abbey and turn it in to Marshal McBride inside.`;
const GREETING = "Wren here. Which quest or NPC are you looking for?";

export function guideClient(appId: string, appCertificate: string) {
  return new AgoraClient({ area: Area.US, appId, appCertificate });
}

export async function startGuide(client: AgoraClient, channel: string, uid: string) {
  const agent = new Agent({
    client,
    instructions: GUIDE_PROMPT + "\n\nField notes:\n" + await loadFieldNotes(),
    greeting: GREETING,
    failureMessage: 'Please wait a moment.',
    maxHistory: 50,
    // VAD controls how the agent detects the start and end of a user's turn.
    turnDetection: {
      config: {
        speech_threshold: 0.5,
        start_of_speech: {
          mode: 'vad',
          vad_config: {
            interrupt_duration_ms: 160, // ms of speech before interruption triggers
            prefix_padding_ms: 300, // audio captured before speech is detected
          },
        },
        end_of_speech: {
          mode: 'vad',
          vad_config: {
            silence_duration_ms: 480, // ms of silence before turn ends
          },
        },
      },
    },
    // RTM carries transcripts to the private relay.
    // enable_tools is required for MCP tool invocation.
    advancedFeatures: { enable_rtm: true, enable_tools: true },
    // Required for browser RTM events:
    // - data_channel: 'rtm' enables RTM delivery path for state/metrics/errors
    // - enable_error_message emits AGENT_ERROR payloads
    // - enable_metrics emits AGENT_METRICS latency payloads
    parameters: {
      // web client → ultra-low-latency chorus profile
      audio_scenario: 'chorus',
      data_channel: 'rtm',
      enable_error_message: true,
      enable_metrics: true,
    },
  })
    .withStt(
      new DeepgramSTT({
        model: 'nova-3',
        language: 'en',
      }),
    )
    .withLlm(
      new OpenAI({
        model: 'gpt-4o-mini',
        greetingMessage: GREETING,
        failureMessage: 'Please wait a moment.',
        maxHistory: 15,
        params: {
          max_tokens: 1024,
          temperature: 0.2,
          top_p: 0.95,
        },
      }),
    )
    .withTts(
      new MiniMaxTTS({
        model: 'speech_2_6_turbo',
        voiceId: 'English_CalmWoman',
      }),
    );

  // remoteUids restricts the agent to only process audio from this user
  const session = agent.createSession({
    channel: channel,
    agentUid: String(DEFAULT_AGENT_UID),
    remoteUids: [uid],
    idleTimeout: 30,
    expiresIn: ExpiresIn.hours(1),
    debug: false, // enable debug to show restful API calls in the console
  });

  return session.start();
}
