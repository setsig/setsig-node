import type { HttpClient } from "../http.js";
import type { TerminalSessionInput, TerminalSessionResponse } from "../types.js";

export class TerminalsResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * Initializes a scoped terminal session for kiosk display or turnstile gatekeeper.
   */
  public async createSession(data: TerminalSessionInput): Promise<TerminalSessionResponse> {
    const payload = {
      terminal_key: data.terminalKey,
      venue_id: data.venueId,
    };

    interface RawTerminalSession {
      status?: string;
      terminal_session_token?: string;
      terminalSessionToken?: string;
      venue_name?: string;
      venueName?: string;
      totp_interval_seconds?: number;
      totpIntervalSeconds?: number;
      scope?: string;
    }

    const res = await this.http.request<RawTerminalSession | { data: RawTerminalSession }>(
      "POST",
      "/v1/terminals/session",
      payload
    );
    const raw = "data" in res && res.data ? res.data : (res as RawTerminalSession);

    return {
      status: raw.status ?? "authenticated",
      terminalSessionToken: raw.terminal_session_token ?? raw.terminalSessionToken ?? "",
      venueName: raw.venue_name ?? raw.venueName ?? "",
      totpIntervalSeconds: raw.totp_interval_seconds ?? raw.totpIntervalSeconds ?? 60,
      scope: raw.scope ?? "tokens:generate_only",
    };
  }
}

