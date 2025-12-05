/*
 * Backstage Backend Entry Point
 *
 * This file bootstraps the Backstage backend with all configured plugins.
 */

import { createBackend } from "@backstage/backend-defaults";
import { createBackendModule } from "@backstage/backend-plugin-api";
import { scaffolderActionsExtensionPoint } from "@backstage/plugin-scaffolder-node/alpha";
import { createGeminiSpecAction } from "./plugins/scaffolder/actions";

// Create custom scaffolder module for Gemini action
const scaffolderModuleGemini = createBackendModule({
  pluginId: "scaffolder",
  moduleId: "gemini-spec-action",
  register(reg) {
    reg.registerInit({
      deps: { scaffolder: scaffolderActionsExtensionPoint },
      async init({ scaffolder }) {
        scaffolder.addActions(createGeminiSpecAction());
      },
    });
  },
});

// Create and start the backend
const backend = createBackend();

// Core plugins
backend.add(import("@backstage/plugin-app-backend/alpha"));
backend.add(import("@backstage/plugin-proxy-backend/alpha"));
backend.add(import("@backstage/plugin-techdocs-backend/alpha"));

// Auth plugins
backend.add(import("@backstage/plugin-auth-backend"));
backend.add(import("@backstage/plugin-auth-backend-module-guest-provider"));

// Catalog plugins
backend.add(import("@backstage/plugin-catalog-backend/alpha"));
backend.add(
  import("@backstage/plugin-catalog-backend-module-scaffolder-entity-model")
);

// Search plugins
backend.add(import("@backstage/plugin-search-backend/alpha"));
backend.add(import("@backstage/plugin-search-backend-module-catalog/alpha"));
backend.add(import("@backstage/plugin-search-backend-module-techdocs/alpha"));

// Scaffolder plugins
backend.add(import("@backstage/plugin-scaffolder-backend/alpha"));
backend.add(import("@backstage/plugin-scaffolder-backend-module-github"));
backend.add(scaffolderModuleGemini);

// Start the backend
backend.start();
