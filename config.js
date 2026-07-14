// =====================================================
// Config — backend endpoints (DO NOT CHANGE)
// =====================================================

const CONFIG = {
    API_URL: "http://localhost:3000/api/telemetry/vehicles/latest",
    SOCKET_URL: "http://localhost:3000",
    HISTORY_LENGTH: 60,       // points kept per chart
    OFFLINE_TIMEOUT_MS: 5000, // no telemetry for this long => offline
    TABLE_PAGE_SIZE: 8,
    DEFAULT_CENTER: [30.0444, 31.2357], // Cairo fallback
    VOLTAGE_MAX: 450, // gauge ceiling for battery pack voltage

    THRESHOLDS: {
        fuelLow: 15,
        fuelCritical: 5,
        engineTempCritical: 105,
        coolantTempCritical: 100,
        oilPressureLow: 1.5,
        rpmHigh: 6000,
        speedHigh: 120
    }
};
