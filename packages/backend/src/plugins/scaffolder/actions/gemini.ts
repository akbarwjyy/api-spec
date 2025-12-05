import { createTemplateAction } from "@backstage/plugin-scaffolder-node";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Creates a custom scaffolder action that generates OpenAPI specifications
 * using Google's Gemini models based on user-provided prompts.
 */
export const createGeminiSpecAction = () => {
  return createTemplateAction<{
    prompt: string;
  }>({
    id: "gemini:generate-spec",
    description: "Generates an OpenAPI spec using Gemini AI based on a prompt",
    schema: {
      input: {
        required: ["prompt"],
        type: "object",
        properties: {
          prompt: {
            title: "Description",
            description: "Deskripsi fungsionalitas API yang ingin dibuat",
            type: "string",
          },
        },
      },
      output: {
        type: "object",
        properties: {
          specContent: {
            title: "Spec Content",
            description: "Generated OpenAPI specification in YAML format",
            type: "string",
          },
        },
      },
    },
    async handler(ctx) {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error(
          "GEMINI_API_KEY environment variable is not set. " +
            "Please configure it in your environment or .env file."
        );
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: process.env.GEMINI_MODEL || "gemini-1.5-pro",
        generationConfig: {
          temperature: 0.2, // Low temperature for consistent formatting
          maxOutputTokens: 8192,
        },
      });

      ctx.logger.info(
        `Generating API Spec via Gemini for prompt: ${ctx.input.prompt}`
      );

      const systemPrompt = `You are a senior technical architect specializing in API design. 
Output ONLY valid OpenAPI 3.0 YAML code based on the user request. 
Do not include markdown code blocks (\`\`\`yaml or \`\`\`). 
Do not include explanations or comments outside the YAML structure.
The output will be written directly to a .yaml file.
Ensure the specification includes:
- Proper info section with title, description, and version
- Appropriate paths with HTTP methods
- Request/response schemas
- Error responses (400, 401, 404, 500)
- Security schemes if authentication is mentioned`;

      const userPrompt = `Create an OpenAPI specification for: ${ctx.input.prompt}`;

      try {
        const result = await model.generateContent([
          { text: systemPrompt },
          { text: userPrompt },
        ]);

        const response = result.response;
        let specContent = response.text() || "";

        if (!specContent) {
          throw new Error(
            "Failed to generate spec content from Gemini - empty response"
          );
        }

        // Clean up response - remove markdown code blocks if present
        specContent = specContent
          .replace(/^```yaml\n?/i, "")
          .replace(/^```\n?/i, "")
          .replace(/\n?```$/i, "")
          .trim();

        // Validate that the output looks like YAML
        if (
          !specContent.includes("openapi:") &&
          !specContent.includes("swagger:")
        ) {
          ctx.logger.warn("Generated content may not be valid OpenAPI spec");
        }

        ctx.logger.info("Successfully generated OpenAPI specification");

        // Output to workspace context
        ctx.output("specContent", specContent);
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(`Gemini API error: ${error.message}`);
        }
        throw error;
      }
    },
  });
};
