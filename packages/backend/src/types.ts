import { Config } from "@backstage/config";
import { Logger } from "winston";
import { PluginDatabaseManager, UrlReader } from "@backstage/backend-common";
import { PluginEndpointDiscovery } from "@backstage/backend-common";
import { IdentityApi } from "@backstage/plugin-auth-node";
import { PermissionEvaluator } from "@backstage/plugin-permission-common";

/**
 * Type definition for plugin environment dependencies.
 * This provides a consistent interface for all backend plugins.
 */
export type PluginEnvironment = {
  logger: Logger;
  database: PluginDatabaseManager;
  config: Config;
  reader: UrlReader;
  discovery: PluginEndpointDiscovery;
  identity: IdentityApi;
  permissions: PermissionEvaluator;
};
