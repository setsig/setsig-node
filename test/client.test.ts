import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  SetsigClient,
  verifyWebhookSignature,
  InvalidSignatureError,
  AuthenticationError,
} from "../dist/index.js";

describe("@setsig/node SDK", () => {
  const secretKey = "test_whsec_secret_key_32bytes_long";

  test("instantiates client with all resources", () => {
    const client = new SetsigClient({
      apiKey: "pk_test_12345",
      secretKey,
      baseURL: "http://localhost:8080",
    });

    assert.ok(client.tokens, "tokens resource defined");
    assert.ok(client.sessions, "sessions resource defined");
    assert.ok(client.venues, "venues resource defined");
    assert.ok(client.billing, "billing resource defined");
    assert.ok(client.webhooks, "webhooks resource defined");
    assert.ok(client.terminals, "terminals resource defined");
  });

  test("throws when missing apiKey", () => {
    assert.throws(() => {
      // @ts-expect-error test invalid param
      new SetsigClient({});
    }, /Missing required 'apiKey'/);
  });

  describe("Webhook signature verification", () => {
    const payload = JSON.stringify({
      event: "session.verified",
      timestamp: "2026-11-04T10:00:00Z",
      tenant_id: "ten_test",
      data: {
        status: "verified",
        session_id: "sess_123",
        client_token: "tkt_456",
        user_ref: "usr_789",
        venue_id: "ven_999",
        distance_meters: 4.2,
        proof_signature: "sig_abc",
      },
    });

    const sign = (ts: number, body: string) =>
      createHmac("sha256", secretKey).update(`t=${ts}.${body}`).digest("hex");

    test("successfully verifies valid HMAC signature", () => {
      const now = Math.floor(Date.now() / 1000);
      const header = `t=${now},v1=${sign(now, payload)}`;

      const isValid = verifyWebhookSignature(payload, header, secretKey);
      assert.equal(isValid, true);
    });

    test("rejects invalid signature with false", () => {
      const now = Math.floor(Date.now() / 1000);
      const invalidSig = "0000000000000000000000000000000000000000000000000000000000000000";
      const header = `t=${now},v1=${invalidSig}`;

      const isValid = verifyWebhookSignature(payload, header, secretKey);
      assert.equal(isValid, false);
    });

    test("throws on expired timestamp outside tolerance", () => {
      const expiredTimestamp = Math.floor(Date.now() / 1000) - 400;
      const header = `t=${expiredTimestamp},v1=${sign(expiredTimestamp, payload)}`;

      assert.throws(() => {
        verifyWebhookSignature(payload, header, secretKey, 300);
      }, InvalidSignatureError);
    });

    test("constructEvent parses and maps snake_case payload to camelCase", () => {
      const client = new SetsigClient({
        apiKey: "pk_test_123",
        secretKey,
      });

      const now = Math.floor(Date.now() / 1000);
      const header = `t=${now},v1=${sign(now, payload)}`;

      const event = client.webhooks.constructEvent(payload, header);
      assert.equal(event.event, "session.verified");
      assert.equal(event.tenantId, "ten_test");
      assert.equal(event.data.sessionId, "sess_123");
      assert.equal(event.data.clientToken, "tkt_456");
      assert.equal(event.data.userRef, "usr_789");
      assert.equal(event.data.venueId, "ven_999");
      assert.equal(event.data.distanceMeters, 4.2);
      assert.equal(event.data.proofSignature, "sig_abc");
    });
  });

  describe("API response envelope & snake_case mapping", () => {
    test("tokens.generate unwraps { status, data } envelope from setsig-backend", async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            status: "success",
            data: {
              token_id: "tkn_abc123",
              qr_payload: "setsig:v1:tkn_abc123:sig",
              expires_at: 1796626000,
              ttl_remaining: 45,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )) as typeof fetch;

      try {
        const client = new SetsigClient({ apiKey: "sk_test_123", baseURL: "http://localhost:8080" });
        const token = await client.tokens.generate({ venueId: "ven_1", ttlSeconds: 45 });
        assert.equal(token.tokenId, "tkn_abc123");
        assert.equal(token.qrPayload, "setsig:v1:tkn_abc123:sig");
        assert.equal(token.expiresAt, 1796626000);
        assert.equal(token.ttlRemaining, 45);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    test("terminals.createSession maps snake_case response to camelCase", async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            status: "authenticated",
            terminal_session_token: "tkn_gate_xyz",
            venue_name: "Main Gate",
            totp_interval_seconds: 60,
            scope: "tokens:generate_only",
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )) as typeof fetch;

      try {
        const client = new SetsigClient({ apiKey: "sk_test_123", baseURL: "http://localhost:8080" });
        const session = await client.terminals.createSession({ terminalKey: "term_1", venueId: "ven_1" });
        assert.equal(session.terminalSessionToken, "tkn_gate_xyz");
        assert.equal(session.venueName, "Main Gate");
        assert.equal(session.totpIntervalSeconds, 60);
        assert.equal(session.scope, "tokens:generate_only");
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe("Error Hierarchy", () => {
    test("instantiates AuthenticationError with status 401", () => {
      const err = new AuthenticationError("Token expired");
      assert.equal(err.name, "AuthenticationError");
      assert.equal(err.statusCode, 401);
      assert.equal(err.code, "ERR_UNAUTHORIZED");
    });
  });
});
