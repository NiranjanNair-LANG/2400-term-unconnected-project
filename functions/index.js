const { Client } = require('@gradio/client');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const logger = require('firebase-functions/logger');

const SPACE_ID = 'BlinkDL/RWKV-Gradio-1';

function parseSteps(output) {
  if (typeof output !== 'string' || !output.trim()) {
    throw new HttpsError('internal', 'The AI returned an empty response. Please try again.');
  }

  const steps = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((line) => line.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim())
    .filter((line) => line.length >= 3 && line.length <= 200)
    .filter((line) => !/^(assistant|user|here are|subtasks?:?)\b/i.test(line));

  const uniqueSteps = [...new Set(steps)].slice(0, 8);
  if (uniqueSteps.length < 2) {
    throw new HttpsError('internal', 'The AI did not return enough clear steps. Try rephrasing your task.');
  }
  return uniqueSteps;
}

exports.generateTaskBreakdown = onCall(
  { region: 'us-central1', timeoutSeconds: 180, memory: '512MiB', maxInstances: 5 },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in before asking for a task breakdown.');
    }

    const task = typeof request.data?.task === 'string' ? request.data.task.trim() : '';
    if (task.length < 4 || task.length > 500) {
      throw new HttpsError('invalid-argument', 'Enter a task between 4 and 500 characters.');
    }

    try {
      const client = await Client.connect(SPACE_ID);
      const result = await client.predict('/evaluate', {
        ctx: `User: Break this large task into 4 to 7 short, specific, actionable subtasks.\nReturn only a numbered list, one subtask per line. Do not add an introduction or explanation.\nTask: ${task}\n\nAssistant:`,
        token_count: 220,
        batch_size: 8,
        temperature: 0.7,
        top_p: 0.5,
        presencePenalty: 1,
        countPenalty: 0.1,
        penalty_decay: 0.99
      });

      const steps = parseSteps(result.data?.[0]);
      return { steps };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      logger.error('Task breakdown generation failed', { error: error.message });
      throw new HttpsError('unavailable', 'The AI service is temporarily unavailable. Please try again shortly.');
    }
  }
);
