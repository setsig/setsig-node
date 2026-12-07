export class TerminalsResource {
    http;
    constructor(http) {
        this.http = http;
    }
    /**
     * Initializes a scoped terminal session for kiosk display or turnstile gatekeeper.
     */
    async createSession(data) {
        const payload = {
            terminal_key: data.terminalKey,
            venue_id: data.venueId,
        };
        const res = await this.http.request("POST", "/v1/terminals/session", payload);
        const raw = "data" in res && res.data ? res.data : res;
        return {
            status: raw.status ?? "authenticated",
            terminalSessionToken: raw.terminal_session_token ?? raw.terminalSessionToken ?? "",
            venueName: raw.venue_name ?? raw.venueName ?? "",
            totpIntervalSeconds: raw.totp_interval_seconds ?? raw.totpIntervalSeconds ?? 60,
            scope: raw.scope ?? "tokens:generate_only",
        };
    }
}
//# sourceMappingURL=terminals.js.map