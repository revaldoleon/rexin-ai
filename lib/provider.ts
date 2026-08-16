import { customProvider, gateway } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const nvidia = createOpenAICompatible({
  name: "nvidia",
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: "https://integrate.api.nvidia.com/v1",
});

export const provider = customProvider({
  languageModels: {
    // OpenAI
    "openai/gpt-5.6-sol": gateway("gpt-5.6-sol"),
    "openai/gpt-5.6-luna": gateway("gpt-5.6-luna"),
    "openai/gpt-5.6-terra": gateway("gpt-5.6-terra"),
    "openai/gpt-5.5": gateway("gpt-5.5"),
    "openai/gpt-5.5-pro": gateway("gpt-5.5-pro"),
    "openai/gpt-5.4": gateway("gpt-5.4"),
    "openai/gpt-5.4-mini": gateway("gpt-5.4-mini"),
    "openai/gpt-5.4-nano": gateway("gpt-5.4-nano"),
    "openai/gpt-5.4-pro": gateway("gpt-5.4-pro"),

    // Anthropic
    "anthropic/claude-fable-5": gateway("claude-fable-5"),
    "anthropic/claude-opus-4-8": gateway("claude-opus-4-8"),
    "anthropic/claude-opus-5": gateway("claude-opus-5"),
    "anthropic/claude-sonnet-4-6": gateway("claude-sonnet-4-6"),
    "anthropic/claude-sonnet-5": gateway("claude-sonnet-5"),
    "anthropic/claude-haiku-4-5": gateway("claude-haiku-4-5"),

    // Google
    "google/gemini-3.6-flash": gateway("gemini-3.6-flash"),
    "google/gemini-3.5-flash": gateway("gemini-3.5-flash"),
    "google/gemini-3.1-pro": gateway("gemini-3.1-pro"),
    "google/gemini-3.1-flash-lite": gateway("gemini-3.1-flash-lite"),
    "google/gemini-3-flash": gateway("gemini-3-flash"),

    // xAI
    "xai/grok-4.5": gateway("grok-4.5"),
    "xai/grok-4.3": gateway("grok-4.3"),
    "xai/grok-build-0.1": gateway("grok-build-0.1"),

    // Alibaba
    "alibaba/qwen3.8-max": gateway("qwen3.8-max"),
    "alibaba/qwen3.7-max": gateway("qwen3.7-max"),
    "alibaba/qwen3.7-plus": gateway("qwen3.7-plus"),
    "alibaba/qwen3.7-flash": gateway("qwen3.7-flash"),

    // DeepSeek
    "deepseek/deepseek-v4-pro": gateway("deepseek-v4-pro"),
    "deepseek/deepseek-v4-flash": gateway("deepseek-v4-flash"),

    // Xiaomi
    "xiaomi/mimo-v2.5-pro": gateway("mimo-v2.5-pro"),
    "xiaomi/mimo-v2.5": gateway("mimo-v2.5"),

    // Z.ai
    "zai/glm-5.2": gateway("glm-5.2"),
    "zai/glm-5.1": gateway("glm-5.1"),
    "zai/glm-5": gateway("glm-5"),

    // MiniMax
    "minimax/m3": gateway("minimax-m3"),
    "minimax/m2.7": gateway("minimax-m2.7"),
    "minimax/m2.5": gateway("minimax-m2.5"),

    // Moonshot AI
    "moonshotai/kimi-k2.7-code": gateway("kimi-k2.7-code"),
    "moonshotai/kimi-k2.6": gateway("kimi-k2.6"),
    "moonshotai/kimi-k2.5": gateway("kimi-k2.5"),


    // Free Models
    "poolside/laguna-s-2.1-free:free": gateway("poolside/laguna-s-2.1-free"),
    "zai/glm-5.2:free": nvidia("z-ai/glm-5.2"),
    "nvidia/nemotron-3-ultra-550b-a55b:free": nvidia("nvidia/nemotron-3-ultra-550b-a55b"),
    "nvidia/nemotron-3-super-120b-a12b:free": nvidia("nvidia/nemotron-3-super-120b-a12b"),
    "nvidia/nemotron-3-nano-30b-a3b:free": nvidia("nvidia/nemotron-3-nano-30b-a3b"),
  },

  transcriptionModels: {
    "openai/gpt-4o-mini-transcribe": gateway.transcription("openai/gpt-4o-mini-transcribe"),
    "openai/gpt-4o-transcribe": gateway.transcription("openai/gpt-4o-transcribe"),
    "openai/whisper-1": gateway.transcription("openai/whisper-1"),
  },
});


