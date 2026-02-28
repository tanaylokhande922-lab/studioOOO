'use server';
/**
 * @fileOverview A GenAI agent for generating personalized safety tips.
 *
 * - getPersonalizedSafetyTips - A function that handles the safety tip generation process.
 * - PersonalizedSafetyTipInput - The input type for the getPersonalizedSafetyTips function.
 * - PersonalizedSafetyTipOutput - The return type for the getPersonalizedSafetyTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedSafetyTipInputSchema = z.object({
  situation: z
    .string()
    .describe("A description of the user's current situation or safety concern."),
  location: z
    .string()
    .optional()
    .describe('The user\u0027s current general location (e.g., city, neighborhood) for more contextual tips.'),
  preferences: z
    .string()
    .optional()
    .describe('Any specific safety preferences or areas of concern the user has (e.g., "focus on public transport safety").'),
});
export type PersonalizedSafetyTipInput = z.infer<
  typeof PersonalizedSafetyTipInputSchema
>;

const PersonalizedSafetyTipOutputSchema = z.object({
  tips: z.array(z.string()).describe('An array of personalized safety tips.'),
});
export type PersonalizedSafetyTipOutput = z.infer<
  typeof PersonalizedSafetyTipOutputSchema
>;

export async function getPersonalizedSafetyTips(
  input: PersonalizedSafetyTipInput
): Promise<PersonalizedSafetyTipOutput> {
  return personalizedSafetyTipFlow(input);
}

const personalizedSafetyTipPrompt = ai.definePrompt({
  name: 'personalizedSafetyTipPrompt',
  input: {schema: PersonalizedSafetyTipInputSchema},
  output: {schema: PersonalizedSafetyTipOutputSchema},
  prompt: `You are a highly experienced safety expert. Your goal is to provide concise, actionable, and personalized safety tips based on the user's input.

Consider the following information:
Situation: {{{situation}}}
{{#if location}}Location: {{{location}}}{{/if}}
{{#if preferences}}Preferences: {{{preferences}}}{{/if}}

Provide 3-5 distinct and practical safety tips. Format them as a JSON array of strings, corresponding to the 'tips' field in the output schema.`,
});

const personalizedSafetyTipFlow = ai.defineFlow(
  {
    name: 'personalizedSafetyTipFlow',
    inputSchema: PersonalizedSafetyTipInputSchema,
    outputSchema: PersonalizedSafetyTipOutputSchema,
  },
  async (input) => {
    const {output} = await personalizedSafetyTipPrompt(input);
    return output!;
  }
);
