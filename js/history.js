/* =========================================================
   NUTRISCAN AI — MEAL HISTORY MODULE
   BIDYUTSCREATIONS
========================================================= */


/* ---------------------------------------------------------
   1. GET HTML ELEMENTS
--------------------------------------------------------- */

function getHistoryElements() {

    return {
        container: document.getElementById("mealHistoryList"),
        typeFilter: document.getElementById("mealTypeFilter"),
        dateFilter: document.getElementById("mealDateFilter"),
        exportButton: document.getElementById("exportReport")
    };

}


/* ---------------------------------------------------------
   2. GET ALL SAVED MEALS
--------------------------------------------------------- */

function getHistoryMeals() {

    if (typeof getMeals !== "function") {
        return [];
    }

    const meals = getMeals();

    return Array.isArray(meals) ? meals : [];

}


/* ---------------------------------------------------------
   3. GET MEAL DETAILS
--------------------------------------------------------- */

function getHistoryMealName(meal) {

    return (
        meal.name ||
        meal.mealName ||
        meal.title ||
        meal.foodName ||
        "Recorded Meal"
    );

}


function getHistoryMealType(meal) {

    return (
        meal.type ||
        meal.mealType ||
        meal.category ||
        "Meal"
    );

}


function getHistoryMealDate(meal) {

    return (
        meal.date ||
        meal.mealDate ||
        meal.createdAt ||
        ""
    );

}


function getHistoryMealNutrition(meal) {

    const nutrition = meal.nutrition || {};

    return {
        calories: Number(
            nutrition.calories ?? meal.calories ?? 0
        ),

        protein: Number(
            nutrition.protein ?? meal.protein ?? 0
        ),

        carbs: Number(
            nutrition.carbs ?? meal.carbs ?? 0
        ),

        fat: Number(
            nutrition.fat ?? meal.fat ?? 0
        ),

        fiber: Number(
            nutrition.fiber ?? meal.fiber ?? 0
        )

    };

}


function formatHistoryNumber(value) {

    return (
        Math.round((Number(value) || 0) * 10) / 10
    );

}


/* ---------------------------------------------------------
   4. FORMAT DATE
--------------------------------------------------------- */

function formatHistoryDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


/* ---------------------------------------------------------
   5. FILTER MEALS
--------------------------------------------------------- */

function filterHistoryMeals() {

    const elements = getHistoryElements();

    let meals = getHistoryMeals();

    const selectedType = elements.typeFilter
        ? elements.typeFilter.value
        : "all";

    const selectedDate = elements.dateFilter
        ? elements.dateFilter.value
        : "";

    if (selectedType && selectedType !== "all") {

        meals = meals.filter(meal => {

            return (
                getHistoryMealType(meal).toLowerCase() ===
                selectedType.toLowerCase()
            );

        });

    }

    if (selectedDate) {

        meals = meals.filter(meal => {

            const mealDate = getHistoryMealDate(meal);

            if (!mealDate) return false;

            const normalizedDate = String(mealDate).slice(0, 10);

            return normalizedDate === selectedDate;

        });

    }

    return meals;

}


/* ---------------------------------------------------------
   6. CREATE EMPTY HISTORY MESSAGE
--------------------------------------------------------- */

function createHistoryEmptyState(message) {

    const empty = document.createElement("div");

    empty.className = "empty-state";

    const icon = document.createElement("span");

    icon.textContent = "🍽️";

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    empty.appendChild(icon);
    empty.appendChild(paragraph);

    return empty;

}


/* ---------------------------------------------------------
   7. CREATE MEAL HISTORY CARD
--------------------------------------------------------- */

function createHistoryMealCard(meal) {

    const card = document.createElement("article");

    card.className = "history-meal-card";

    const header = document.createElement("div");

    header.className = "history-meal-header";

    const details = document.createElement("div");

    details.className = "history-meal-details";

    const title = document.createElement("h3");

    title.textContent = getHistoryMealName(meal);

    const type = document.createElement("span");

    type.className = "history-meal-type";

    type.textContent = getHistoryMealType(meal);

    const date = document.createElement("small");

    date.textContent = formatHistoryDate(
        getHistoryMealDate(meal)
    );

    details.appendChild(title);
    details.appendChild(type);
    details.appendChild(date);

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-meal-button";

    deleteButton.textContent = "Delete";

    deleteButton.dataset.mealId = meal.id;

    deleteButton.setAttribute(
        "aria-label",
        "Delete " + getHistoryMealName(meal)
    );

    header.appendChild(details);
    header.appendChild(deleteButton);

    const nutrition = getHistoryMealNutrition(meal);

    const nutritionGrid = document.createElement("div");

    nutritionGrid.className = "history-nutrition-grid";

    const nutritionItems = [

        {
            label: "Calories",
            value: formatHistoryNumber(nutrition.calories),
            unit: "kcal"
        },

        {
            label: "Protein",
            value: formatHistoryNumber(nutrition.protein),
            unit: "g"
        },

        {
            label: "Carbs",
            value: formatHistoryNumber(nutrition.carbs),
            unit: "g"
        },

        {
            label: "Fat",
            value: formatHistoryNumber(nutrition.fat),
            unit: "g"
        }

    ];

    nutritionItems.forEach(item => {

        const box = document.createElement("div");

        box.className = "history-nutrition-item";

        const label = document.createElement("span");

        label.textContent = item.label;

        const value = document.createElement("strong");

        value.textContent = item.value + " " + item.unit;

        box.appendChild(label);
        box.appendChild(value);

        nutritionGrid.appendChild(box);

    });

    card.appendChild(header);
    card.appendChild(nutritionGrid);

    return card;

}


/* ---------------------------------------------------------
   8. DISPLAY MEAL HISTORY
--------------------------------------------------------- */

function renderMealHistory() {

    const elements = getHistoryElements();

    if (!elements.container) return;

    const meals = filterHistoryMeals();

    elements.container.replaceChildren();

    if (meals.length === 0) {

        elements.container.appendChild(
            createHistoryEmptyState(
                "No meals found. Try changing your filters."
            )
        );

        return;

    }

    // Newest records first.
    meals.sort((a, b) => {

        const dateA = new Date(getHistoryMealDate(a)).getTime() || 0;

        const dateB = new Date(getHistoryMealDate(b)).getTime() || 0;

        return dateB - dateA;

    });

    meals.forEach(meal => {

        elements.container.appendChild(
            createHistoryMealCard(meal)
        );

    });

}


/* ---------------------------------------------------------
   9. DELETE A MEAL
--------------------------------------------------------- */

function handleHistoryDelete(mealId) {

    if (!mealId || typeof deleteMeal !== "function") {
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete this meal?"
    );

    if (!confirmed) return;

    const deleted = deleteMeal(mealId);

    if (deleted === false) {

        window.alert("Unable to delete this meal.");

        return;

    }

    renderMealHistory();

    if (typeof refreshDashboard === "function") {
        refreshDashboard();
    }

    window.dispatchEvent(
        new Event("mealsUpdated")
    );

}


/* ---------------------------------------------------------
   10. CSV ESCAPING
--------------------------------------------------------- */

function escapeCSVValue(value) {

    const text = String(value ?? "");

    return '"' + text.replace(/"/g, '""') + '"';

}


/* ---------------------------------------------------------
   11. EXPORT MEAL HISTORY AS CSV
--------------------------------------------------------- */

function exportMealHistoryCSV() {

    const meals = getHistoryMeals();

    if (meals.length === 0) {

        window.alert(
            "There are no meal records to export."
        );

        return;

    }

    const headers = [

        "Date",
        "Meal Name",
        "Meal Type",
        "Calories (kcal)",
        "Protein (g)",
        "Carbohydrates (g)",
        "Fat (g)",
        "Fiber (g)"

    ];

    const rows = meals.map(meal => {

        const nutrition = getHistoryMealNutrition(meal);

        return [

            getHistoryMealDate(meal),

            getHistoryMealName(meal),

            getHistoryMealType(meal),

            formatHistoryNumber(nutrition.calories),

            formatHistoryNumber(nutrition.protein),

            formatHistoryNumber(nutrition.carbs),

            formatHistoryNumber(nutrition.fat),

            formatHistoryNumber(nutrition.fiber)

        ];

    });

    const csvContent = [

        headers.map(escapeCSVValue).join(","),

        ...rows.map(row =>
            row.map(escapeCSVValue).join(",")
        )

    ].join("\n");

    // UTF-8 BOM helps spreadsheet programs display
    // Assamese and Hindi text correctly.

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "NutriScan_Meal_History_" +
        new Date().toISOString().slice(0, 10) +
        ".csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

}


/* ---------------------------------------------------------
   12. INITIALIZE HISTORY FILTERS
--------------------------------------------------------- */

function initializeHistory() {

    const elements = getHistoryElements();

    if (elements.typeFilter) {

        elements.typeFilter.addEventListener(
            "change",
            renderMealHistory
        );

    }

    if (elements.dateFilter) {

        elements.dateFilter.addEventListener(
            "change",
            renderMealHistory
        );

    }

    if (elements.exportButton) {

        elements.exportButton.addEventListener(
            "click",
            exportMealHistoryCSV
        );

    }

    if (elements.container) {

        elements.container.addEventListener(
            "click",
            event => {

                const button = event.target.closest(
                    ".delete-meal-button"
                );

                if (!button) return;

                handleHistoryDelete(
                    button.dataset.mealId
                );

            }
        );

    }

    renderMealHistory();

    console.log(
        "NutriScan AI Meal History initialized."
    );

}


/* ---------------------------------------------------------
   13. REFRESH HISTORY AUTOMATICALLY
--------------------------------------------------------- */

window.addEventListener(
    "mealSaved",
    renderMealHistory
);

window.addEventListener(
    "mealsUpdated",
    renderMealHistory
);


/* ---------------------------------------------------------
   14. START MODULE
--------------------------------------------------------- */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeHistory
    );

} else {

    initializeHistory();

}
</CodeBlock>

### 3. Commit the file

Click **Commit changes**.

Your folder should now look like this:

```text
js/
├── translations.js
├── storage.js
├── nutrition.js
├── camera.js
├── food-analyzer.js
├── dashboard.js
└── history.js
