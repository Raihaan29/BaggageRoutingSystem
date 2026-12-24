const lanes = {
    A: { capacity: 1, bags: [] },
    B: { capacity: 2, bags: [] }
};

const state = {
    beltReady: true,
    bufferCapacity: 2,
    buffer: [],
    seen: new Set(),
    processed: 0,
    accepted: 0,
    buffered: 0,
    rejected: 0
};

const elements = {
    bagForm: document.querySelector("#bagForm"),
    bagId: document.querySelector("#bagId"),
    destination: document.querySelector("#destination"),
    priority: document.querySelector("#priority"),
    beltToggle: document.querySelector("#beltToggle"),
    beltText: document.querySelector("#beltText"),
    bufferCapacity: document.querySelector("#bufferCapacity"),
    retryButton: document.querySelector("#retryButton"),
    resetButton: document.querySelector("#resetButton"),
    clearLogButton: document.querySelector("#clearLogButton"),
    activityLog: document.querySelector("#activityLog"),
    processedCount: document.querySelector("#processedCount"),
    acceptedCount: document.querySelector("#acceptedCount"),
    bufferedCount: document.querySelector("#bufferedCount"),
    rejectedCount: document.querySelector("#rejectedCount"),
    systemStatus: document.querySelector("#systemStatus"),
    statusDot: document.querySelector(".status-dot"),
    belt: document.querySelector(".belt")
};

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}

function addLog(result, message) {
    const entry = document.createElement("div");
    entry.className = "log-entry";
    entry.innerHTML = `
        <span class="log-time">${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
        <span class="log-result ${result.toLowerCase()}">${escapeHtml(result)}</span>
        <span>${escapeHtml(message)}</span>
    `;
    elements.activityLog.prepend(entry);
}

function updateMetrics() {
    elements.processedCount.textContent = state.processed;
    elements.acceptedCount.textContent = state.accepted;
    elements.bufferedCount.textContent = state.buffer.length;
    elements.rejectedCount.textContent = state.rejected;

    for (const name of ["A", "B"]) {
        const lane = lanes[name];
        const laneElement = document.querySelector(`[data-lane="${name}"]`);
        const countElement = document.querySelector(`#lane${name}Count`);
        const bagElement = document.querySelector(`#lane${name}Bags`);

        laneElement.classList.toggle("full", lane.bags.length >= lane.capacity);
        countElement.textContent = `${lane.bags.length} / ${lane.capacity}`;
        bagElement.innerHTML = lane.bags.map(bag =>
            `<div class="bag-chip ${bag.priority === "PRIORITY" ? "priority" : ""}">${escapeHtml(bag.id)}</div>`
        ).join("");
    }
}

function rejectBag(bag, reason) {
    state.rejected++;
    addLog("Rejected", `${bag.id}: ${reason}`);
}

function bufferBag(bag, reason) {
    if (state.buffer.length < state.bufferCapacity) {
        state.buffer.push(bag);
        state.buffered++;
        addLog("Buffered", `${bag.id}: ${reason}`);
    } else {
        rejectBag(bag, "buffer full");
    }
}

function routeBag(bag) {
    state.processed++;

    if (state.seen.has(bag.id)) {
        rejectBag(bag, "duplicate ID");
        updateMetrics();
        return;
    }
    state.seen.add(bag.id);

    const lane = lanes[bag.destination];
    if (!lane) {
        rejectBag(bag, "unknown destination");
        updateMetrics();
        return;
    }

    if (!state.beltReady) {
        bufferBag(bag, "belt not ready");
        updateMetrics();
        return;
    }

    if (lane.bags.length < lane.capacity) {
        lane.bags.push(bag);
        state.accepted++;
        addLog("Accepted", `Lane ${bag.destination} accepted ${bag.id}`);
    } else {
        bufferBag(bag, "destination lane full");
    }

    updateMetrics();
}

function retryBuffered() {
    const attemptCount = state.buffer.length;
    const remaining = [];

    state.buffer.sort((a, b) =>
        a.priority === b.priority
            ? a.id.localeCompare(b.id)
            : a.priority === "PRIORITY" ? -1 : 1
    );

    for (const bag of state.buffer) {

        const lane = lanes[bag.destination];
        if (state.beltReady && lane && lane.bags.length < lane.capacity) {
            lane.bags.push(bag);
            state.accepted++;
            addLog("Accepted", `Lane ${bag.destination} accepted buffered ${bag.id}`);
        } else {
            remaining.push(bag);
        }
    }

    state.buffer = remaining;
    state.buffered = state.buffer.length;
    updateMetrics();

    if (attemptCount === 0) {
        addLog("Info", "No buffered bags to retry");
    }
}

elements.bagForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = elements.bagId.value.trim();
    if (!id) return;

    routeBag({
        id,
        destination: elements.destination.value,
        priority: elements.priority.value
    });

    elements.bagId.value = `B${String(Number(elements.bagId.value.replace(/\D/g, "")) + 1 || 106).padStart(3, "0")}`;
});

elements.beltToggle.addEventListener("change", () => {
    state.beltReady = elements.beltToggle.checked;
    elements.beltText.textContent = state.beltReady ? "Ready" : "Stopped";
    elements.beltText.style.color = state.beltReady ? "var(--green)" : "var(--red)";
    elements.systemStatus.textContent = state.beltReady ? "System operational" : "Conveyor stopped";
    elements.statusDot.classList.toggle("offline", !state.beltReady);
    elements.belt.classList.toggle("running", state.beltReady);
});

elements.bufferCapacity.addEventListener("change", () => {
    state.bufferCapacity = Math.max(0, Number(elements.bufferCapacity.value) || 0);
    elements.bufferCapacity.value = state.bufferCapacity;

    while (state.buffer.length > state.bufferCapacity) {
        const bag = state.buffer.pop();
        rejectBag(bag, "buffer capacity reduced");
    }
    updateMetrics();
});

elements.retryButton.addEventListener("click", retryBuffered);

elements.resetButton.addEventListener("click", () => {
    lanes.A.bags = [];
    lanes.B.bags = [];
    state.buffer = [];
    state.seen = new Set();
    state.processed = 0;
    state.accepted = 0;
    state.buffered = 0;
    state.rejected = 0;
    state.bufferCapacity = 2;
    state.beltReady = true;
    elements.bufferCapacity.value = "2";
    elements.beltToggle.checked = true;
    elements.beltText.textContent = "Ready";
    elements.beltText.style.color = "var(--green)";
    elements.systemStatus.textContent = "System operational";
    elements.statusDot.classList.remove("offline");
    elements.belt.classList.add("running");
    elements.activityLog.innerHTML = "";
    addLog("Info", "Simulation reset");
    updateMetrics();
});

elements.clearLogButton.addEventListener("click", () => {
    elements.activityLog.innerHTML = "";
});

elements.belt.classList.add("running");
addLog("Info", "Baggage routing system ready");
updateMetrics();
