// Expected first fast (Pakistan). Actual dates depend on moon sighting.
const RAMADAN_DATES = ["2027-02-08", "2028-01-28", "2029-01-16", "2030-01-06"];
const DAY = 86400000;
const $ = (id) => document.getElementById(id);
let preview = false;
let custom = null;
try { custom = localStorage.getItem("ramadanDate"); } catch (e) { }

// "YYYY-MM-DD" -> local midnight
function parseDate(text) {
    const [y, m, d] = text.split("-").map(Number);
    return new Date(y, m - 1, d);
}

// Ramadan is "over" 30 days after it starts
const isUpcomingOrRunning = (text) => Date.now() < parseDate(text).getTime() + 30 * DAY;

function getTarget() {
    if (custom && isUpcomingOrRunning(custom)) return custom;
    return RAMADAN_DATES.find(isUpcomingOrRunning);
}

function addMonths(date, count) {
    const result = new Date(date);
    result.setDate(1);
    result.setMonth(result.getMonth() + count);
    const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
    result.setDate(Math.min(date.getDate(), lastDay));
    return result;
}

function timeLeft(now, target) {
    let months = (target.getFullYear() - now.getFullYear()) * 12 + target.getMonth() - now.getMonth();
    if (addMonths(now, months) > target) months--;
    let rest = target - addMonths(now, months);
    const take = (size) => {
        const n = Math.floor(rest / size);
        rest -= n * size;
        return n;
    };
    return { months, weeks: take(7 * DAY), days: take(DAY), hours: take(3600000), minutes: take(60000), seconds: take(1000) };
}

function update() {
    const text = getTarget();
    const now = new Date();
    const target = text ? parseDate(text) : null;
    const arrived = preview || (target && now >= target);

    $("countdown").hidden = arrived || !target;
    $("mubarak").hidden = !arrived;
    $("title").textContent = arrived ? "The blessed month is here" : "Counting down to Ramadan";

    if (!target) {
        $("subtitle").textContent = "Choose the next Ramadan date below.";
        return;
    }
    $("subtitle").textContent = "Expected first fast: " +
        target.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (document.activeElement !== $("dateInput")) $("dateInput").value = text;

    if (!arrived) {
        for (const [unit, value] of Object.entries(timeLeft(now, target))) {
            $(unit).textContent = String(value).padStart(2, "0");
        }
    }
}

$("dateInput").addEventListener("change", (e) => {
    custom = e.target.value || null;
    try {
        if (custom) localStorage.setItem("ramadanDate", custom);
        else localStorage.removeItem("ramadanDate");
    } catch (err) { }
    update();
});

$("preview").addEventListener("click", () => {
    preview = !preview;
    $("preview").textContent = preview ? "Back to countdown" : "Preview Ramadan message";
    update();
});

update();
setInterval(update, 1000);