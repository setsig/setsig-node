"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyWebhookSignature = exports.SetsigClient = void 0;
const http_js_1 = require("./http.js");
const tokens_js_1 = require("./resources/tokens.js");
const sessions_js_1 = require("./resources/sessions.js");
const venues_js_1 = require("./resources/venues.js");
const billing_js_1 = require("./resources/billing.js");
const webhooks_js_1 = require("./resources/webhooks.js");
const terminals_js_1 = require("./resources/terminals.js");
class SetsigClient {
    tokens;
    sessions;
    venues;
    billing;
    webhooks;
    terminals;
    http;
    constructor(options) {
        if (!options.apiKey) {
            throw new Error("Missing required 'apiKey' in SetsigClient configuration");
        }
        const baseURL = options.baseURL || "https://api.setsig.com";
        const timeoutMs = options.timeoutMs ?? 15000;
        const maxRetries = options.maxRetries ?? 3;
        this.http = new http_js_1.HttpClient({
            apiKey: options.apiKey,
            baseURL,
            timeoutMs,
            maxRetries,
        });
        this.tokens = new tokens_js_1.TokensResource(this.http);
        this.sessions = new sessions_js_1.SessionsResource(this.http);
        this.venues = new venues_js_1.VenuesResource(this.http);
        this.billing = new billing_js_1.BillingResource(this.http);
        this.webhooks = new webhooks_js_1.WebhooksResource(options.secretKey);
        this.terminals = new terminals_js_1.TerminalsResource(this.http);
    }
}
exports.SetsigClient = SetsigClient;
// Re-export types, crypto utilities, and domain errors
__exportStar(require("./types.js"), exports);
__exportStar(require("./errors.js"), exports);
var crypto_js_1 = require("./crypto.js");
Object.defineProperty(exports, "verifyWebhookSignature", { enumerable: true, get: function () { return crypto_js_1.verifyWebhookSignature; } });
exports.default = SetsigClient;
//# sourceMappingURL=index.js.map