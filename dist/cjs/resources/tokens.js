"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokensResource = void 0;
class TokensResource {
    http;
    constructor(http) {
        this.http = http;
    }
    /**
     * Generates a new dynamic TOTP presence token and QR payload for display on a venue kiosk.
     */
    async generate(input) {
        const payload = {
            venue_id: input.venueId,
            ttl_seconds: input.ttlSeconds ?? 60,
            host_telemetry: input.hostTelemetry,
            bind_to_client_token: input.bindToClientToken,
        };
        const res = await this.http.request("POST", "/v1/tokens/generate", payload);
        const data = "data" in res && res.data ? res.data : res;
        return {
            tokenId: data.token_id,
            qrPayload: data.qr_payload,
            expiresAt: data.expires_at,
            ttlRemaining: data.ttl_remaining,
        };
    }
}
exports.TokensResource = TokensResource;
//# sourceMappingURL=tokens.js.map