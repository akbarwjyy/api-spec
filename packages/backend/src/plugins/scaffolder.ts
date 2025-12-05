import { CatalogClient } from "@backstage/catalog-client";
import {
  createRouter,
  createBuiltinActions,
} from "@backstage/plugin-scaffolder-backend";
import { ScmIntegrations } from "@backstage/integration";
import { Router } from "express";
import type { PluginEnvironment } from "../types";
import { createOpenAiSpecAction } from "./actions";

/**
 * Creates and configures the scaffolder plugin with custom actions.
 * This includes the built-in Backstage actions plus our custom OpenAI action.
 */
export default async function createPlugin(
  env: PluginEnvironment
): Promise<Router> {
  const catalogClient = new CatalogClient({
    discoveryApi: env.discovery,
  });

  const integrations = ScmIntegrations.fromConfig(env.config);

  // Create built-in scaffolder actions
  const builtInActions = createBuiltinActions({
    integrations,
    catalogClient,
    config: env.config,
    reader: env.reader,
  });

  // Combine built-in actions with custom actions
  const actions = [
    ...builtInActions,
    createOpenAiSpecAction(), // Custom OpenAI action for generating API specs
  ];

  return await createRouter({
    actions,
    logger: env.logger,
    config: env.config,
    database: env.database,
    reader: env.reader,
    catalogClient,
    identity: env.identity,
    permissions: env.permissions,
  });
}
