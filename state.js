// =====================================================
// State — Single Source Of Truth
// =====================================================

const Store = (() => {

    const vehicles = new Map();

   const history = new Map();
 // آخر 60 قراءة

    let selectedId = null;

    const listeners = {

        vehicleUpdate: [],

        selectionChange: [],

        fleetChange: []

    };

    // =========================================

    function on(event, callback) {

        listeners[event].push(callback);

        return () => {

            listeners[event] =
                listeners[event].filter(cb => cb !== callback);

        };

    }

    function emit(event, payload) {

        listeners[event].forEach(cb => {

            try {

                cb(payload);

            }

            catch (err) {

                console.error(err);

            }

        });

    }

    // =========================================

    function ensureHistory(id) {

        if (!history.has(id)) {

            history.set(id,{
    labels:[],
    speed:[],
    rpm:[],
    fuel:[],
    engineTemp:[]
});
        }

        return history.get(id);

    }

    // =========================================

    function upsertVehicle(raw) {

        if (!raw || !raw.vehicleID) return;

        const isNew = !vehicles.has(raw.vehicleID);

        const vehicle = {

            vehicleID: raw.vehicleID,

            speed: Number(raw.speed) || 0,

            rpm: Number(raw.rpm) || 0,

            fuelLevel: Number(raw.fuelLevel) || 0,

            fuelConsumption:
                Number(raw.fuelConsumption) || 0,

            engineTemperature:
                Number(raw.engineTemperature) || 0,

            coolantTemperature:
                Number(raw.coolantTemperature) || 0,

            oilPressure:
    Number(raw.oilPressure) || 0,

batteryVoltage:
    Number(raw.batteryVoltage) || 12.6,

engineLoad:
    Number(raw.engineLoad) || 0,

            throttlePosition:
                Number(raw.throttlePosition) || 0,

            gear:
                raw.gear || "N",

            tripDistance:
                Number(raw.tripDistance) || 0,

            odometer:
                Number(raw.odometer) || 0,

            latitude:
                raw.latitude ?? null,

            longitude:
                raw.longitude ?? null,

            gpsStatus:
                raw.gpsStatus || "NO FIX",

            lastSeen:
                Date.now()

        };

        vehicles.set(vehicle.vehicleID, vehicle);

        // =========================================

        const h = ensureHistory(vehicle.vehicleID);

        const label =
            new Date().toLocaleTimeString([], {

                hour12: false

            });

        h.labels.push(label);

        h.speed.push(vehicle.speed);
h.rpm.push(vehicle.rpm);
h.fuel.push(vehicle.fuelLevel);
h.engineTemp.push(vehicle.engineTemperature);

      while (h.labels.length > CONFIG.HISTORY_LENGTH) {

    h.labels.shift();
    h.speed.shift();
    h.rpm.shift();
    h.fuel.shift();
    h.engineTemp.shift();

}

        if (isNew && !selectedId) {

            selectedId = vehicle.vehicleID;

        }

        emit("vehicleUpdate", vehicle);

        if (isNew) {

            emit("fleetChange");

        }

    }

    // =========================================

    function hydrate(list) {

        const arr =
            Array.isArray(list)
                ? list
                : [list];

        arr.filter(Boolean).forEach(upsertVehicle);

    }

    // =========================================

    function select(id) {

        if (!vehicles.has(id)) return;

        if (selectedId === id) return;

        selectedId = id;

        emit("selectionChange", id);

    }

    // =========================================

    function getSelected() {

        return selectedId

            ? vehicles.get(selectedId)

            : null;

    }

 function getSelectedHistory() {

    if (!selectedId || !history.has(selectedId)) {

        return {
            labels: [],
            speed: [],
            rpm: [],
            fuel: [],
            engineTemp: []
        };

    }

    return history.get(selectedId);

}

    // =========================================

    function isOnline(vehicle) {

        return vehicle &&

            (Date.now() - vehicle.lastSeen)

            < CONFIG.OFFLINE_TIMEOUT_MS;

    }

    function all() {

        return Array.from(

            vehicles.values()

        );

    }

    // =========================================

   return {

    hydrate,

    all,

    getSelected,

    select,

    upsertVehicle,

    getSelectedHistory,

    on,

    emit,

    isOnline,

    get selectedId() {
        return selectedId;
    }

};

})();