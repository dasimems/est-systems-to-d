import { addDays } from "date-fns";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || "";

export type TAITask = {
  title: string;
  description?: string;
  daysFromNow: number; // 0 = today, 1 = tomorrow, etc.
};

export type TAIAnalysisResult = {
  success: boolean;
  tasks: TAITask[];
  message?: string;
};

/**
 * Transcribes audio using OpenAI Whisper API
 */
export const transcribeAudio = async (
  audioUri: string
): Promise<{ success: boolean; text: string; error?: string }> => {
  try {
    const formData = new FormData();

    // Create file object from URI
    const audioFile = {
      uri: audioUri,
      type: "audio/m4a",
      name: "recording.m4a",
    } as any;

    formData.append("file", audioFile);
    formData.append("model", "whisper-1");
    formData.append("language", "en");

    const response = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Transcription failed");
    }

    const data = await response.json();
    return { success: true, text: data.text };
  } catch (error) {
    console.error("Transcription error:", error);
    return {
      success: false,
      text: "",
      error: (error as Error).message || "Failed to transcribe audio",
    };
  }
};

/**
 * Extracts tasks from transcribed text using GPT
 */
export const extractTasksFromText = async (
  text: string
): Promise<TAIAnalysisResult> => {
  try {
    if (!text || text.trim().length === 0) {
      return {
        success: false,
        tasks: [],
        message: "No speech detected. Please try again.",
      };
    }

    const systemPrompt = `You are a task extraction assistant. Extract todo tasks from the user's speech.
For each task, provide:
- title: A concise task title (max 50 characters)
- description: Optional brief description
- daysFromNow: Number of days from today the task should be due (0 = today, 1 = tomorrow, 7 = next week, etc.)

If the user mentions specific timeframes like "tomorrow", "next week", "in 3 days", convert them to daysFromNow.
If no timeframe is mentioned, default to 1 (tomorrow).

Return a JSON object with this exact structure:
{
  "tasks": [
    { "title": "Task title", "description": "optional description", "daysFromNow": 1 }
  ]
}

If no tasks can be extracted from the text, return:
{
  "tasks": [],
  "message": "No tasks found in the recording"
}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Task extraction failed");
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);

    if (!parsed.tasks || parsed.tasks.length === 0) {
      return {
        success: false,
        tasks: [],
        message:
          parsed.message ||
          "No tasks could be extracted from your recording. Please try again.",
      };
    }

    return {
      success: true,
      tasks: parsed.tasks,
    };
  } catch (error) {
    console.error("Task extraction error:", error);
    return {
      success: false,
      tasks: [],
      message: (error as Error).message || "Failed to extract tasks",
    };
  }
};

/**
 * Full pipeline: transcribe audio and extract tasks
 */
export const analyzeAudioForTasks = async (
  audioUri: string
): Promise<TAIAnalysisResult> => {
  // Step 1: Transcribe audio
  const transcription = await transcribeAudio(audioUri);

  if (!transcription.success) {
    return {
      success: false,
      tasks: [],
      message: transcription.error || "Failed to transcribe audio",
    };
  }

  console.log("Transcription:", transcription.text);

  // Step 2: Extract tasks from transcription
  return extractTasksFromText(transcription.text);
};

/**
 * Convert AI tasks to app task format with proper dates
 */
export const convertAITasksToAppTasks = (
  aiTasks: TAITask[]
): Array<{ title: string; description?: string; endAt: Date }> => {
  return aiTasks.map((task) => ({
    title: task.title,
    description: task.description,
    endAt: addDays(new Date(), task.daysFromNow),
  }));
};
