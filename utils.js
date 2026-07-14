// =====================================================
// Utils — formatting, counters, alerts, geo fallback
// =====================================================

const Utils = (() => {

    function fmt(n, decimals = 0) {
        if (n === null || n === undefined || Number.isNaN(n)) return "--";
        return Number(n).toFixed(decimals);
    }

    // Animates a number counting up/down inside an element. Cancels any
    // in-flight animation on the same element to avoid overlapping RAF loops.
    const activeAnimations = new WeakMap();

    function animateValue(el, toValue, decimals = 0, suffix = "") {
        if (!el) return;

        if (activeAnimations.has(el)) {
            cancelAnimationFrame(activeAnimations.get(el));
        }

        const fromValue = parseFloat(el.dataset.rawValue || "0") || 0;
        const duration = 500;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = fromValue + (toValue - fromValue) * eased;
            el.textContent = fmt(current, decimals) + suffix;

            if (progress < 1) {
                activeAnimations.set(el, requestAnimationFrame(step));
            } else {
                el.dataset.rawValue = String(toValue);
                activeAnimations.delete(el);
            }
        }

        el.dataset.rawValue = el.dataset.rawValue || "0";
        activeAnimations.set(el, requestAnimationFrame(step));
    }

    function debounce(fn, wait = 200) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout(() => fn(...args), wait);
        };
    }

    // Deterministic pseudo-offset so a vehicle without real GPS still gets a
    // stable position on the map instead of jumping every tick.
    function hashOffset(id) {
        let hash = 0;
        for (let i = 0; i < id.length; i++) {
            hash = (hash << 5) - hash + id.charCodeAt(i);
            hash |= 0;
        }
        const latOffset = ((hash % 1000) / 1000) * 0.3 - 0.15;
        const lngOffset = (((hash >> 8) % 1000) / 1000) * 0.3 - 0.15;
        return { latOffset, lngOffset };
    }

    function resolvePosition(vehicle) {
        if (typeof vehicle.latitude === "number" && typeof vehicle.longitude === "number") {
            return [vehicle.latitude, vehicle.longitude];
        }
        const { latOffset, lngOffset } = hashOffset(vehicle.vehicleID);
        return [
            CONFIG.DEFAULT_CENTER[0] + latOffset,
            CONFIG.DEFAULT_CENTER[1] + lngOffset
        ];
    }

    // Returns the worst-severity alert list for a single vehicle.
    function getAlerts(vehicle) {
        const alerts = [];
        const T = CONFIG.THRESHOLDS;

        if (!Store.isOnline(vehicle)) {
            alerts.push({ level: "critical", message: `${vehicle.vehicleID} is offline` });
            return alerts; // no point evaluating stale telemetry further
        }
        if (vehicle.fuelLevel <= T.fuelCritical) {
            alerts.push({ level: "critical", message: `${vehicle.vehicleID} critical fuel level (${fmt(vehicle.fuelLevel)}%)` });
        } else if (vehicle.fuelLevel <= T.fuelLow) {
            alerts.push({ level: "warning", message: `${vehicle.vehicleID} low fuel level (${fmt(vehicle.fuelLevel)}%)` });
        }
        if (vehicle.engineTemperature >= T.engineTempCritical) {
            alerts.push({ level: "critical", message: `${vehicle.vehicleID} engine overheating (${fmt(vehicle.engineTemperature)}°C)` });
        }
        if (vehicle.coolantTemperature >= T.coolantTempCritical) {
            alerts.push({ level: "critical", message: `${vehicle.vehicleID} coolant overheating (${fmt(vehicle.coolantTemperature)}°C)` });
        }
        if (vehicle.oilPressure <= T.oilPressureLow) {
            alerts.push({ level: "critical", message: `${vehicle.vehicleID} low oil pressure (${fmt(vehicle.oilPressure, 1)} bar)` });
        }
        if (vehicle.rpm >= T.rpmHigh) {
            alerts.push({ level: "warning", message: `${vehicle.vehicleID} high RPM (${fmt(vehicle.rpm)})` });
        }
        if (vehicle.speed >= T.speedHigh) {
            alerts.push({ level: "warning", message: `${vehicle.vehicleID} overspeed (${fmt(vehicle.speed)} km/h)` });
        }
        return alerts;
    }

    function statusOf(vehicle) {
        if (!Store.isOnline(vehicle)) return "offline";
        const alerts = getAlerts(vehicle);
        if (alerts.some(a => a.level === "critical")) return "critical";
        if (alerts.some(a => a.level === "warning")) return "warning";
        return "online";
    }

    return { fmt, animateValue, debounce, resolvePosition, getAlerts, statusOf };
})();
