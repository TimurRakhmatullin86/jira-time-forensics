// Forge entry points. Each exported function handles one Rovo action.
// The business logic lives in resolvers/; this file is routing only.

import { summarizeTicket as summarize } from './resolvers/summarize.js';
import { findBlockers as blockers } from './resolvers/blockers.js';
import { suggestNext as suggest } from './resolvers/suggest.js';
import { renderPanel } from './resolvers/panel.js';
import { handleMcp } from './resolvers/mcp.js';

export const summarizeTicket = async (payload) => summarize(payload?.issueKey);
export const findBlockers = async (payload) => blockers(payload?.issueKey);
export const suggestNext = async (payload) => suggest(payload?.issueKey);
export const panelFn = async (payload) => renderPanel(payload);
export const mcpHandlerFn = async (payload) => handleMcp(payload);

// Resolver for the UI Kit issue panel: the frontend calls invoke('panelFn').
import Resolver from '@forge/resolver';

const resolver = new Resolver();
resolver.define('panelFn', ({ context }) => renderPanel({ extension: context?.extension }));
export const panelResolver = resolver.getDefinitions();
