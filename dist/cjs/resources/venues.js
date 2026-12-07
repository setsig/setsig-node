"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VenuesResource = void 0;
function mapVenue(raw) {
    const venue = {
        id: String(raw.id ?? ""),
        name: String(raw.name ?? ""),
        latitude: Number(raw.latitude ?? 0),
        longitude: Number(raw.longitude ?? 0),
        hardwareProfile: String(raw.hardware_profile ?? raw.hardwareProfile ?? "STANDARD_GPS"),
    };
    const tenantId = raw.tenant_id ?? raw.tenantId;
    if (typeof tenantId === "string")
        venue.tenantId = tenantId;
    const externalReference = raw.external_reference ?? raw.externalReference;
    if (typeof externalReference === "string")
        venue.externalReference = externalReference;
    const radiusMeters = raw.radius_meters ?? raw.radiusMeters;
    if (typeof radiusMeters === "number")
        venue.radiusMeters = radiusMeters;
    const altitudeMeters = raw.altitude_meters ?? raw.altitudeMeters;
    if (typeof altitudeMeters === "number")
        venue.altitudeMeters = altitudeMeters;
    const hardwareConfig = raw.hardware_config ?? raw.hardwareConfig;
    if (hardwareConfig && typeof hardwareConfig === "object") {
        venue.hardwareConfig = hardwareConfig;
    }
    const bleBeaconUuid = raw.ble_beacon_uuid ?? raw.bleBeaconUuid;
    if (typeof bleBeaconUuid === "string")
        venue.bleBeaconUuid = bleBeaconUuid;
    if (raw.status === "ACTIVE" || raw.status === "INACTIVE") {
        venue.status = raw.status;
    }
    const totpIntervalSeconds = raw.totp_interval_seconds ?? raw.totpIntervalSeconds;
    if (typeof totpIntervalSeconds === "number")
        venue.totpIntervalSeconds = totpIntervalSeconds;
    const secretKeyPreview = raw.secret_key_preview ?? raw.secretKeyPreview;
    if (typeof secretKeyPreview === "string")
        venue.secretKeyPreview = secretKeyPreview;
    const requireVisualProof = raw.require_visual_proof ?? raw.requireVisualProof;
    if (typeof requireVisualProof === "boolean")
        venue.requireVisualProof = requireVisualProof;
    const visualProofPrompt = raw.visual_proof_prompt ?? raw.visualProofPrompt;
    if (typeof visualProofPrompt === "string")
        venue.visualProofPrompt = visualProofPrompt;
    const countryCode = raw.country_code ?? raw.countryCode;
    if (typeof countryCode === "string")
        venue.countryCode = countryCode;
    const isArchived = raw.is_archived ?? raw.isArchived;
    if (typeof isArchived === "boolean")
        venue.isArchived = isArchived;
    const activeSessionsCount = raw.active_sessions_count ?? raw.activeSessionsCount;
    if (typeof activeSessionsCount === "number")
        venue.activeSessionsCount = activeSessionsCount;
    const createdAt = raw.created_at ?? raw.createdAt;
    if (typeof createdAt === "string")
        venue.createdAt = createdAt;
    const updatedAt = raw.updated_at ?? raw.updatedAt;
    if (typeof updatedAt === "string")
        venue.updatedAt = updatedAt;
    return venue;
}
class VenuesResource {
    http;
    constructor(http) {
        this.http = http;
    }
    /**
     * Lists physical venues and check-in checkpoints.
     */
    async list(params) {
        const query = new URLSearchParams();
        if (params?.status)
            query.set("status", params.status);
        if (params?.hardwareProfile)
            query.set("hardware_profile", params.hardwareProfile);
        const path = `/v1/venues${query.toString() ? `?${query.toString()}` : ""}`;
        const res = await this.http.request("GET", path);
        const items = Array.isArray(res) ? res : (res.data ?? []);
        return items.map(mapVenue);
    }
    /**
     * Retrieves single venue details and active telemetry profile.
     */
    async get(id) {
        const res = await this.http.request("GET", `/v1/venues/${id}`);
        const raw = res.data && typeof res.data === "object" ? res.data : res;
        return mapVenue(raw);
    }
    /**
     * Creates a new venue boundary with hardware profile and coordinates.
     */
    async create(data) {
        const payload = {
            name: data.name,
            external_reference: data.externalReference,
            coordinates: {
                latitude: data.coordinates.latitude,
                longitude: data.coordinates.longitude,
                radius_meters: data.coordinates.radiusMeters,
                altitude_meters: data.coordinates.altitudeMeters,
            },
            hardware_profile: data.hardwareProfile,
            hardware_config: data.hardwareConfig,
            settings: data.settings
                ? {
                    totp_interval_seconds: data.settings.totpIntervalSeconds,
                    allow_mock_locations: data.settings.allowMockLocations,
                }
                : undefined,
            require_visual_proof: data.requireVisualProof,
            visual_proof_prompt: data.visualProofPrompt,
            country_code: data.countryCode,
        };
        const res = await this.http.request("POST", "/v1/venues", payload);
        const raw = res.data && typeof res.data === "object" ? res.data : res;
        return mapVenue(raw);
    }
    /**
     * Rotates venue's TOTP secret key, instantly invalidating cached kiosk seeds.
     */
    async rotateSecret(id) {
        const res = await this.http.request("POST", `/v1/venues/${id}/rotate-secret`);
        const raw = "data" in res && res.data ? res.data : res;
        return {
            newSecretPreview: raw.new_secret_preview ?? "",
        };
    }
    /**
     * Archives a venue (soft delete).
     */
    async archive(id) {
        await this.http.request("DELETE", `/v1/venues/${id}`);
    }
}
exports.VenuesResource = VenuesResource;
//# sourceMappingURL=venues.js.map