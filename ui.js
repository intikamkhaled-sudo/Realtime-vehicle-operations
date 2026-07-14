// =====================================================
// Vehicle Data System
// UI Module
// =====================================================

const UI = (() => {

    // ==========================================
    // Module State
    // ==========================================

    const els = {};

    let searchTerm = "";
    let historySearchTerm = "";

    let eventsBound = false;

    // Fleet sidebar caching
    const fleetCardMap = new Map(); // vehicleID -> { root, speed, fuel, rpm, status }
    let fleetSignature = "";
    let fleetSearchAtBuild = null;

    // Alert history
    const alertHistory = [];
    const ALERT_RETENTION_MS = 24 * 60 * 60 * 1000; // 24 hours
    let alertsSignature = "";

    // History table
    const tableRows = [];
    const TABLE_MAX_ROWS = 500;
    const TABLE_PAGE_SIZE = 25;

    let tablePage = 1;
    let tableSort = {
        key: "lastSeen",
        dir: "desc"
    };

    // ==========================================
    // Cache DOM Elements
    // ==========================================

    function cacheElements() {

        [
            // Sidebar
            "vehicleList",
            "searchVehicle",

            // Connection
            "connectionStatus",

            // KPI
            "kpiTotal",
            "kpiOnline",
            "kpiOffline",
            "kpiAlerts",

            // Vehicle
            "vehicleName",
            "vehicleStatus",

            "speedValue",
            "rpmValue",
            "fuelLevelValue",
            "fuelConsumptionValue",

            "engineTempValue",
            "coolantTempValue",
            "oilPressureValue",

            "batteryVoltageValue",

            "engineLoadValue",
            "throttleValue",

            "gearValue",

            "tripValue",
            "odometerValue",

            "latitude",
            "longitude",

            "lastUpdate",

            // Alerts
            "alertsPanel",

            // History Table
            "historyBody",
            "historySearch",
            "historyPagination"

        ].forEach(id => {
            els[id] = document.getElementById(id);
        });

    }

    // ==========================================
    // Shared Helpers
    // ==========================================

    function debounce(fn, delay) {
        let timer = null;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delay);
        };
    }

    function statusClass(status) {
        switch (status) {
            case "online":
                return "status-online";
            case "warning":
                return "status-warning";
            case "critical":
                return "status-critical";
            default:
                return "status-offline";
        }
    }

    function statusBadgeClass(status) {
        switch (status) {
            case "online":
                return "bg-online";
            case "warning":
                return "bg-warning-status";
            case "critical":
                return "bg-critical";
            default:
                return "bg-offline";
        }
    }

    function setValue(id, value, decimals = 0, unit = "") {
        if (!els[id]) return;
        Utils.animateValue(els[id], Number(value) || 0, decimals, unit);
    }

    // ==========================================
    // Fleet Sidebar (diffed, not fully rebuilt)
    // ==========================================

    function getFilteredVehicles() {
        return Store.all()
            .filter(v =>
                v.vehicleID.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .sort((a, b) => a.vehicleID.localeCompare(b.vehicleID));
    }

    function buildVehicleCard(vehicle) {
        const status = Utils.statusOf(vehicle);

        const root = document.createElement("div");
        root.className = `vehicle-item border-${status}`;
        root.dataset.vehicleId = vehicle.vehicleID;

        const header = document.createElement("div");
        header.className = "d-flex justify-content-between align-items-center";

        const title = document.createElement("strong");
        title.textContent = vehicle.vehicleID;

        const statusDot = document.createElement("span");
        statusDot.className = statusClass(status);

        header.appendChild(title);
        header.appendChild(statusDot);

        const speedRow = document.createElement("div");
        speedRow.className = "small mt-2";
        speedRow.textContent = `Speed : ${Utils.fmt(vehicle.speed)} km/h`;

        const fuelRow = document.createElement("div");
        fuelRow.className = "small";
        fuelRow.textContent = `Fuel : ${Utils.fmt(vehicle.fuelLevel)} %`;

        const rpmRow = document.createElement("div");
        rpmRow.className = "small";
        rpmRow.textContent = `RPM : ${Utils.fmt(vehicle.rpm)}`;

        root.appendChild(header);
        root.appendChild(speedRow);
        root.appendChild(fuelRow);
        root.appendChild(rpmRow);

        root.addEventListener("click", () => {
            Store.select(vehicle.vehicleID);
            highlightSelectedVehicle();
        });

        return {
            root,
            statusDot,
            speedRow,
            fuelRow,
            rpmRow
        };
    }

    function rebuildFleetList(vehicles) {
        fleetCardMap.clear();
        els.vehicleList.innerHTML = "";

        if (!vehicles.length) {
            els.vehicleList.innerHTML = `
                <div class="empty-hint">
                    No Vehicles Found
                </div>
            `;
            return;
        }

        const fragment = document.createDocumentFragment();

        vehicles.forEach(vehicle => {
            const card = buildVehicleCard(vehicle);
            fleetCardMap.set(vehicle.vehicleID, card);
            fragment.appendChild(card.root);
        });

        els.vehicleList.appendChild(fragment);
        highlightSelectedVehicle();
    }

    function updateFleetValues(vehicles) {
        vehicles.forEach(vehicle => {
            const card = fleetCardMap.get(vehicle.vehicleID);
            if (!card) return;

            const status = Utils.statusOf(vehicle);

            card.root.className = `vehicle-item border-${status}`;
            card.statusDot.className = statusClass(status);

            card.speedRow.textContent = `Speed : ${Utils.fmt(vehicle.speed)} km/h`;
            card.fuelRow.textContent = `Fuel : ${Utils.fmt(vehicle.fuelLevel)} %`;
            card.rpmRow.textContent = `RPM : ${Utils.fmt(vehicle.rpm)}`;
        });

        highlightSelectedVehicle();
    }

    function highlightSelectedVehicle() {
        fleetCardMap.forEach((card, vehicleID) => {
            card.root.classList.toggle("active", vehicleID === Store.selectedId);
        });
    }

    function renderFleet() {
        const vehicles = getFilteredVehicles();
        const signature = vehicles.map(v => v.vehicleID).join(",");
        const searchChanged = fleetSearchAtBuild !== searchTerm;

        if (signature !== fleetSignature || searchChanged) {
            rebuildFleetList(vehicles);
            fleetSignature = signature;
            fleetSearchAtBuild = searchTerm;
        } else {
            updateFleetValues(vehicles);
        }
    }

    // ==========================================
    // KPI Cards
    // ==========================================

    function renderKPIs() {
        const vehicles = Store.all();

        const total = vehicles.length;
        const online = vehicles.filter(Store.isOnline).length;
        const offline = total - online;

        let alerts = 0;
        vehicles.forEach(v => {
            alerts += Utils.getAlerts(v).length;
        });

        setValue("kpiTotal", total);
        setValue("kpiOnline", online);
        setValue("kpiOffline", offline);
        setValue("kpiAlerts", alerts);

        if (els.connectionStatus) {
            if (online > 0) {
                els.connectionStatus.textContent = "LIVE";
                els.connectionStatus.className = "badge bg-online";
            } else {
                els.connectionStatus.textContent = "OFFLINE";
                els.connectionStatus.className = "badge bg-offline";
            }
        }
    }

    // ==========================================
    // Selected Vehicle Panel
    // ==========================================

    function renderSelectedVehicle() {
        const vehicle = Store.getSelected();

        if (!vehicle) {
            if (els.vehicleName) els.vehicleName.textContent = "No Vehicle";
            if (els.vehicleStatus) els.vehicleStatus.textContent = "--";
            return;
        }

        const status = Utils.statusOf(vehicle);

        if (els.vehicleName) els.vehicleName.textContent = vehicle.vehicleID;

        if (els.vehicleStatus) {
            els.vehicleStatus.textContent = status.toUpperCase();
            els.vehicleStatus.className = `badge ${statusBadgeClass(status)}`;
        }

        setValue("speedValue", vehicle.speed, 0, " km/h");
        setValue("rpmValue", vehicle.rpm, 0, " rpm");
        setValue("fuelLevelValue", vehicle.fuelLevel, 0, " %");
        setValue("fuelConsumptionValue", vehicle.fuelConsumption, 1, " L/100km");

        setValue("engineTempValue", vehicle.engineTemperature, 1, " °C");
        setValue("coolantTempValue", vehicle.coolantTemperature, 1, " °C");
        setValue("oilPressureValue", vehicle.oilPressure, 1, " bar");

        setValue("batteryVoltageValue", vehicle.batteryVoltage, 1, " V");

        setValue("engineLoadValue", vehicle.engineLoad, 0, " %");
        setValue("throttleValue", vehicle.throttlePosition, 0, " %");

        if (els.gearValue) {
            els.gearValue.textContent = vehicle.gear || "N";
        }

        setValue("tripValue", vehicle.tripDistance, 1, " km");
        setValue("odometerValue", vehicle.odometer, 1, " km");

        if (els.latitude) {
            els.latitude.textContent =
                vehicle.latitude != null ? Number(vehicle.latitude).toFixed(6) : "--";
        }

        if (els.longitude) {
            els.longitude.textContent =
                vehicle.longitude != null ? Number(vehicle.longitude).toFixed(6) : "--";
        }

        if (els.lastUpdate) {
            els.lastUpdate.textContent = new Date(vehicle.lastSeen).toLocaleTimeString();
        }
    }

    // ==========================================
    // Alert History
    // ==========================================

    function alertKey(alert) {
        return `${alert.vehicleID}::${alert.message}::${alert.level}`;
    }

    function pruneAlerts() {
        const cutoff = Date.now() - ALERT_RETENTION_MS;

        for (let i = alertHistory.length - 1; i >= 0; i--) {
            if (alertHistory[i].timestamp < cutoff) {
                alertHistory.splice(i, 1);
            }
        }
    }

    function collectNewAlerts() {
        const seen = new Set(alertHistory.map(alertKey));

        Store.all().forEach(vehicle => {
            const raw = Utils.getAlerts(vehicle) || [];

            raw.forEach(entry => {
                const message = typeof entry === "string" ? entry : entry.message;
                const level = typeof entry === "string" ? "warning" : (entry.level || "warning");

                const alert = {
                    vehicleID: vehicle.vehicleID,
                    message,
                    level,
                    timestamp: Date.now()
                };

                const key = alertKey(alert);

                if (!seen.has(key)) {
                    seen.add(key);
                    alertHistory.push(alert);
                }
            });
        });
    }

    function buildAlertRow(alert) {
        const row = document.createElement("div");
        row.className = `alert-item alert-${alert.level}`;

        const meta = document.createElement("div");
        meta.className = "d-flex justify-content-between align-items-center";

        const vehicleSpan = document.createElement("strong");
        vehicleSpan.textContent = alert.vehicleID;

        const timeSpan = document.createElement("span");
        timeSpan.className = "small";
        timeSpan.textContent = new Date(alert.timestamp).toLocaleTimeString();

        meta.appendChild(vehicleSpan);
        meta.appendChild(timeSpan);

        const message = document.createElement("div");
        message.className = "small";
        message.textContent = alert.message;

        row.appendChild(meta);
        row.appendChild(message);

        return row;
    }

    function renderAlerts() {
        if (!els.alertsPanel) return;

        collectNewAlerts();
        pruneAlerts();

        const sorted = [...alertHistory].sort((a, b) => b.timestamp - a.timestamp);
        const signature = sorted.map(alertKey).join("|");

        if (signature === alertsSignature) {
            return;
        }

        alertsSignature = signature;
        els.alertsPanel.innerHTML = "";

        if (!sorted.length) {
            els.alertsPanel.innerHTML = `
                <div class="empty-hint">
                    No Alerts
                </div>
            `;
            return;
        }

        const fragment = document.createDocumentFragment();
        sorted.forEach(alert => fragment.appendChild(buildAlertRow(alert)));
        els.alertsPanel.appendChild(fragment);
    }

    // ==========================================
    // History Table
    // ==========================================

    function compareRows(a, b) {
        const { key, dir } = tableSort;
        const va = a[key];
        const vb = b[key];

        let result;

        if (typeof va === "number" && typeof vb === "number") {
            result = va - vb;
        } else {
            result = String(va ?? "").localeCompare(String(vb ?? ""));
        }

        return dir === "asc" ? result : -result;
    }

    function getFilteredSortedRows() {
        const term = historySearchTerm.toLowerCase();

        const filtered = term
            ? tableRows.filter(row =>
                Object.values(row).some(v =>
                    String(v ?? "").toLowerCase().includes(term)
                )
            )
            : tableRows.slice();

        return filtered.sort(compareRows);
    }

    function buildTableRow(row) {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${row.lastSeen ? new Date(row.lastSeen).toLocaleTimeString() : "--"}</td>
            <td>${Utils.fmt(row.speed)}</td>
            <td>${Utils.fmt(row.rpm)}</td>
            <td>${Utils.fmt(row.fuelLevel)}</td>
            <td>${Utils.fmt(row.engineTemperature, 1)}</td>
            <td>${Utils.fmt(row.oilPressure, 1)}</td>
        `;

        return tr;
    }

    function renderPagination(totalRows) {
        if (!els.historyPagination) return;

        const totalPages = Math.max(1, Math.ceil(totalRows / TABLE_PAGE_SIZE));

        if (tablePage > totalPages) tablePage = totalPages;
        if (tablePage < 1) tablePage = 1;

        els.historyPagination.innerHTML = "";

        const fragment = document.createDocumentFragment();

        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "btn btn-sm btn-page";
        prev.textContent = "Prev";
        prev.disabled = tablePage <= 1;
        prev.dataset.action = "prev";
        fragment.appendChild(prev);

        const info = document.createElement("span");
        info.className = "small mx-2";
        info.textContent = `Page ${tablePage} / ${totalPages}`;
        fragment.appendChild(info);

        const next = document.createElement("button");
        next.type = "button";
        next.className = "btn btn-sm btn-page";
        next.textContent = "Next";
        next.disabled = tablePage >= totalPages;
        next.dataset.action = "next";
        fragment.appendChild(next);

        els.historyPagination.appendChild(fragment);
    }

    function renderTable() {
        if (!els.historyBody) return;

        const rows = getFilteredSortedRows();
        const totalPages = Math.max(1, Math.ceil(rows.length / TABLE_PAGE_SIZE));

        if (tablePage > totalPages) tablePage = totalPages;
        if (tablePage < 1) tablePage = 1;

        const start = (tablePage - 1) * TABLE_PAGE_SIZE;
        const pageRows = rows.slice(start, start + TABLE_PAGE_SIZE);

        els.historyBody.innerHTML = "";

        if (!pageRows.length) {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td colspan="6" class="empty-hint">No Records</td>`;
            els.historyBody.appendChild(tr);
        } else {
            const fragment = document.createDocumentFragment();
            pageRows.forEach(row => fragment.appendChild(buildTableRow(row)));
            els.historyBody.appendChild(fragment);
        }

        renderPagination(rows.length);
    }

    function pushTableRow(row) {
        tableRows.unshift(row);

        if (tableRows.length > TABLE_MAX_ROWS) {
            tableRows.length = TABLE_MAX_ROWS;
        }

        renderTable();
    }

    // ==========================================
    // Events
    // ==========================================

    function bindEvents() {
        if (eventsBound) return;
        eventsBound = true;

        if (els.searchVehicle) {
            els.searchVehicle.addEventListener(
                "input",
                debounce(e => {
                    searchTerm = e.target.value || "";
                    renderFleet();
                }, 250)
            );
        }

        if (els.historySearch) {
            els.historySearch.addEventListener(
                "input",
                debounce(e => {
                    historySearchTerm = e.target.value || "";
                    tablePage = 1;
                    renderTable();
                }, 250)
            );
        }

        const table = els.historyBody ? els.historyBody.closest("table") : null;
        const thead = table ? table.querySelector("thead") : null;

        if (thead) {
            thead.addEventListener("click", e => {
                const th = e.target.closest("[data-key]");
                if (!th) return;

                const key = th.dataset.key;

                if (tableSort.key === key) {
                    tableSort.dir = tableSort.dir === "asc" ? "desc" : "asc";
                } else {
                    tableSort.key = key;
                    tableSort.dir = "asc";
                }

                renderTable();
            });
        }

        if (els.historyPagination) {
            els.historyPagination.addEventListener("click", e => {
                const btn = e.target.closest("[data-action]");
                if (!btn) return;

                if (btn.dataset.action === "prev") tablePage -= 1;
                if (btn.dataset.action === "next") tablePage += 1;

                renderTable();
            });
        }
    }

    // ==========================================
    // Public API
    // ==========================================

    function init() {
        cacheElements();
        bindEvents();
        renderAll();
    }

    function renderAll() {
        renderKPIs();
        renderFleet();
        renderSelectedVehicle();
        renderAlerts();
        renderTable();
    }

    return {
        init,
        renderAll,
        renderKPIs,
        renderFleet,
        renderSelectedVehicle,
        renderAlerts,
        renderTable,
        pushTableRow
    };

})();