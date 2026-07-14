// =====================================================
// Main
// Wires REST + Socket.IO to the dashboard
// =====================================================
console.log("MAIN VERSION 5");
(() => {

    let dirty = true;
    // ===============================
// Update Scheduler
// ===============================

let lastFleetUpdate = 0;
let lastVehicleUpdate = 0;
let lastChartUpdate = 0;
let lastMapUpdate = 0;

const FLEET_INTERVAL = 60000;      // دقيقة
const VEHICLE_INTERVAL = 10000;    // 10 ثوانى
const CHART_INTERVAL = 10000;      // 10 ثوانى
const MAP_INTERVAL = 10000;        // 10 ثوانى
    // ==========================================
    // Trigger Render
    // ==========================================

    function markDirty() {

        dirty = true;

    }

    // ==========================================
    // Initial API Load
    // ==========================================

    async function hydrateFromApi() {

        try {

            const response = await fetch(CONFIG.API_URL);

            const result = await response.json();

            const telemetry = result.data || result;

            Store.hydrate(telemetry);

            telemetry.forEach(vehicle => {

                if (vehicle.vehicleID === Store.selectedId) {

                    UI.pushTableRow(vehicle);

                }

            });

        }

        catch (err) {

            console.error(

                "Initial telemetry fetch failed:",

                err

            );

        }

        finally {

            markDirty();

        }

    }

    // ==========================================
    // Socket.IO
    // ==========================================

    function bindSocket() {

        const socket = io(CONFIG.SOCKET_URL);

        socket.on("connect", () => {

            console.log(

                "Socket connected:",

                socket.id

            );

        });

        socket.on("disconnect", () => {

            console.log(

                "Socket disconnected"

            );

        });

        socket.on("telemetry", data => {

            const packets =

                Array.isArray(data)

                    ? data

                    : [data];

            packets.forEach(packet => {

                Store.upsertVehicle(packet);

                const vehicle = Store.all().find(

                    v =>

                        v.vehicleID ===

                        packet.vehicleID

                );

                if (

                    vehicle &&

                    vehicle.vehicleID ===

                    Store.selectedId

                ) {

                    UI.pushTableRow(vehicle);

                }

            });

            markDirty();

        });

    }

    // ==========================================
    // Render Loop
    // ==========================================


function renderFrame() {

    if (!dirty) return;

    const now = Date.now();

    // ============================
    // KPI (كل ثانية)
    // ============================

    UI.renderKPIs();

    // ============================
    // Fleet List (كل دقيقة)
    // ============================

    if (now - lastFleetUpdate >= FLEET_INTERVAL) {

        UI.renderFleet();

        lastFleetUpdate = now;

    }

    // ============================
    // Selected Vehicle
    // ============================

    UI.renderSelectedVehicle();
Gauges.render();

    // ============================
    // Charts
    // ============================

    if (now - lastChartUpdate >= CHART_INTERVAL) {

        Charts.render();

        lastChartUpdate = now;

    }

    // ============================
    // Map
    // ============================

    if (now - lastMapUpdate >= MAP_INTERVAL) {

        FleetMap.render();

        lastMapUpdate = now;

    }

    dirty = false;

}

    // ==========================================
    // Init
    // ==========================================

    function init() {

        UI.init();

        Charts.init();

        Gauges.init();

        FleetMap.init();

        Store.on(

            "vehicleUpdate",

            markDirty

        );

        Store.on(

            "fleetChange",

            markDirty

        );

        Store.on("selectionChange", () => {

    UI.renderSelectedVehicle();

    Gauges.render();

    Charts.render();

    FleetMap.render();

    FleetMap.followSelected();

    UI.renderTable();

    markDirty();

});

        hydrateFromApi();

        bindSocket();

        setInterval(

            renderFrame,

            400

        );

        setInterval(

            markDirty,

            1000

        );

    }

    document.addEventListener(

        "DOMContentLoaded",

        init

    );

})();

