"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyWebhookSignature = verifyWebhookSignature;
const node_crypto_1 = require("node:crypto");
const errors_js_1 = require("./errors.js");
/**
 * Verifies the X-Setsig-Signature header against the raw payload and HMAC secret key.
 * Uses timingSafeEqual to prevent timing side-channel attacks.
 *
 * Header format: t={timestamp},v1={hex_signature}
 */
function verifyWebhookSignature(rawPayload, signatureHeader, secretKey, toleranceSeconds = 300) {
    if (!signatureHeader || !secretKey) {
        throw new errors_js_1.InvalidSignatureError("Missing signature header or secret key");
    }
    const parts = signatureHeader.split(",");
    let timestampStr = null;
    let signatureHex = null;
    for (const part of parts) {
        const [key, value] = part.trim().split("=");
        if (key === "t" && value) {
            timestampStr = value;
        }
        else if (key === "v1" && value) {
            signatureHex = value;
        }
    }
    if (!timestampStr || !signatureHex) {
        throw new errors_js_1.InvalidSignatureError("Signature format invalid (expected t=...,v1=...)");
    }
    // Timestamp freshness validation (replay window protection)
    const timestamp = parseInt(timestampStr, 10);
    const now = Math.floor(Date.now() / 1000);
    if (isNaN(timestamp) || Math.abs(now - timestamp) > toleranceSeconds) {
        throw new errors_js_1.InvalidSignatureError(`Webhook timestamp outside tolerance (${toleranceSeconds}s)`);
    }
    const payloadBuffer = Buffer.isBuffer(rawPayload)
        ? rawPayload
        : Buffer.from(rawPayload, "utf-8");
    const signedPayload = Buffer.concat([
        Buffer.from(`t=${timestampStr}.`, "utf-8"),
        payloadBuffer,
    ]);
    const computedHmac = (0, node_crypto_1.createHmac)("sha256", secretKey)
        .update(signedPayload)
        .digest("hex");
    const expectedBuffer = Buffer.from(signatureHex, "utf-8");
    const computedBuffer = Buffer.from(computedHmac, "utf-8");
    if (expectedBuffer.length !== computedBuffer.length) {
        return false;
    }
    return (0, node_crypto_1.timingSafeEqual)(expectedBuffer, computedBuffer);
}
//# sourceMappingURL=crypto.js.map