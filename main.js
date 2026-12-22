// Locale Loader: Loads the current locale file.
const localeSelect = document.querySelector("#locale-select")

export function populateLocaleSwitcher(locales, activeCode, onChange) {
    localeSelect.replaceChildren();

    for (const [code, data] of locales) {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = data.meta?.nativeName ?? code.toUpperClass();
        option.selected = code === activeCode;
        localeSelect.appendChild(option);
    }

    localeSelect.onchange = (e) => onChange(e.target.value);
}

// Locale Direction: Changes the direction of the text automatically.
function applyLocalDirection(container, localeMeta) {
    const dir = localeMeta?.dir === "rtl" ? "rtl" : "ltr";
    container.setAttribute("dir", dir);
}

// Reset Button: Resets the engine. (Primarily a debugging tool. Not a feature.)
const resetBtn = document.getElementById("reset-btn");

resetBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    engine.start("start");
});