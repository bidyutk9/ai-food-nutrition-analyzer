
/* =========================================================
   NUTRISCAN AI — DASHBOARD MODULE
   BIDYUTSCREATIONS
========================================================= */

let nutritionChartInstance = null;


/* ---------------------------------------------------------
   1. GET TODAY'S NUTRITION DATA
--------------------------------------------------------- */

function getDashboardNutrition() {

    if (typeof getTodayNutritionTotals === "function") {

        return getTodayNutritionTotals();

    }

    return {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    };

}


/* ---------------------------------------------------------
   2. GET DAILY GOALS
--------------------------------------------------------- */

function getDashboardGoals() {

    if (typeof getGoals === "function") {

        return getGoals();

    }

    return {
        calories: 2000,
        protein: 100,
        carbs: 250,
        fat: 65
    };

}


/* ---------------------------------------------------------
   3. FORMAT NUTRITION VALUES
--------------------------------------------------------- */

function dashboardFormat(value) {

    const number = Number(value) || 0;

    return Math.round(number * 10) / 10;

}


function dashboardCalories(value) {

    return Math.round(Number(value) || 0);

}


/* ---------------------------------------------------------
   4. UPDATE CALORIE CARDS
--------------------------------------------------------- */

function updateCalorieCards() {

    const nutrition = getDashboardNutrition();
    const goals = getDashboardGoals();

    const totalCalories = dashboardCalories(
        nutrition.calories
    );

    const calorieGoal = dashboardCalories(
        goals.calories
    );

    const remainingCalories = Math.max(
        0,
        calorieGoal - totalCalories
    );

    const caloriesElement = document.getElementById(
        "totalCalories"
    );

    const goalElement = document.getElementById(
        "calorieGoal"
    );

    const remainingElement = document.getElementById(
        "remainingCalories"
    );

    if (caloriesElement) {
        caloriesElement.textContent = totalCalories.toLocaleString();
    }

    if (goalElement) {
        goalElement.textContent = calorieGoal.toLocaleString();
    }

    if (remainingElement) {
        remainingElement.textContent =
            remainingCalories.toLocaleString();
    }

}


/* ---------------------------------------------------------
   5. UPDATE MACRONUTRIENT PROGRESS
--------------------------------------------------------- */

function createMacroProgressItem(
    name,
    consumed,
    target,
    unit
) {

    const safeConsumed = Math.max(
        0,
        Number(consumed) || 0
    );

    const safeTarget = Math.max(
        0,
        Number(target) || 0
    );

    const percentage = safeTarget > 0
        ? Math.min(
            100,
            (safeConsumed / safeTarget) * 100
        )
        : 0;

    const wrapper = document.createElement("div");

    wrapper.className = "macro-item";

    const heading = document.createElement("div");

    heading.className = "macro-heading";

    const nameElement = document.createElement("span");

    nameElement.textContent = name;

    const valueElement = document.createElement("strong");

    valueElement.textContent =
        `${dashboardFormat(safeConsumed)} / ${dashboardFormat(safeTarget)} ${unit}`;

    heading.appendChild(nameElement);
    heading.appendChild(valueElement);

    const track = document.createElement("div");

    track.className = "progress-track";

    const bar = document.createElement("div");

    bar.className = "progress-bar";

    bar.style.width = `${percentage}%`;

    track.appendChild(bar);

    const percentageText = document.createElement("small");

    percentageText.className = "progress-percentage";

    percentageText.textContent =
        `${Math.round(percentage)}% of daily target`;

    wrapper.appendChild(heading);
    wrapper.appendChild(track);
    wrapper.appendChild(percentageText);

    return wrapper;

}


function updateMacroProgress() {

    const container = document.getElementById(
        "macroProgress"
    );

    if (!container) return;

    const nutrition = getDashboardNutrition();
    const goals = getDashboardGoals();

    const macroItems = [

        {
            name: "Protein",
            consumed: nutrition.protein,
            target: goals.protein,
            unit: "g"
        },

        {
            name: "Carbohydrates",
            consumed: nutrition.carbs,
            target: goals.carbs,
            unit: "g"
        },

        {
            name: "Fat",
            consumed: nutrition.fat,
            target: goals.fat,
            unit: "g"
        }

    ];

    container.replaceChildren();

    macroItems.forEach(item => {

        container.appendChild(
            createMacroProgressItem(
                item.name,
                item.consumed,
                item.target,
                item.unit
            )
        );

    });

}


/* ---------------------------------------------------------
   6. CREATE NUTRITION CHART
--------------------------------------------------------- */

function updateNutritionChart() {

    const canvas = document.getElementById(
        "nutritionChart"
    );

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const nutrition = getDashboardNutrition();

    const protein = Math.max(
        0,
        Number(nutrition.protein) || 0
    );

    const carbs = Math.max(
        0,
        Number(nutrition.carbs) || 0
    );

    const fat = Math.max(
        0,
        Number(nutrition.fat) || 0
    );

    if (nutritionChartInstance) {

        nutritionChartInstance.destroy();

    }

    nutritionChartInstance = new Chart(
        canvas,
        {
            type: "doughnut",

            data: {

                labels: [
                    "Protein",
                    "Carbohydrates",
                    "Fat"
                ],

                datasets: [

                    {
                        data: [
                            protein,
                            carbs,
                            fat
                        ],

                        backgroundColor: [
                            "#27845c",
                            "#e5ad48",
                            "#e47c69"
                        ],

                        borderWidth: 0,

                        hoverOffset: 6

                    }

                ]

            },

            options: {

                responsive: true,

                maintainAspectRatio: true,

                cutout: "65%",

                plugins: {

                    legend: {
                        position: "bottom"
                    },

                    tooltip: {

                        callbacks: {

                            label: function(context) {

                                return (
                                    context.label +
                                    ": " +
                                    dashboardFormat(context.raw) +
                                    " g"
                                );

                            }

                        }

                    }

                }

            }

        }
    );

}


/* ---------------------------------------------------------
   7. GET MEAL DISPLAY INFORMATION
--------------------------------------------------------- */

function getDashboardMealName(meal) {

    return (
        meal.name ||
        meal.mealName ||
        meal.title ||
        meal.foodName ||
        "Recorded Meal"
    );

}


function getDashboardMealType(meal) {

    return (
        meal.type ||
        meal.mealType ||
        meal.category ||
        "Meal"
    );

}


function getDashboardMealCalories(meal) {

    if (
        meal.nutrition &&
        meal.nutrition.calories !== undefined
    ) {

        return dashboardCalories(
            meal.nutrition.calories
        );

    }

    if (meal.calories !== undefined) {

        return dashboardCalories(meal.calories);

    }

    return 0;

}


/* ---------------------------------------------------------
   8. DISPLAY TODAY'S MEALS
--------------------------------------------------------- */

function updateRecentMeals() {

    const container = document.getElementById(
        "recentMeals"
    );

    if (!container) return;

    let meals = [];

    if (typeof getTodayMeals === "function") {

        meals = getTodayMeals() || [];

    }

    container.replaceChildren();

    if (meals.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        const icon = document.createElement("span");

        icon.textContent = "🍽️";

        const message = document.createElement("p");

        message.textContent =
            "No meals recorded yet.";

        empty.appendChild(icon);
        empty.appendChild(message);

        container.appendChild(empty);

        return;

    }

    const recentMeals = meals.slice(-5).reverse();

    recentMeals.forEach(meal => {

        const item = document.createElement("div");

        item.className = "recent-meal-item";

        const details = document.createElement("div");

        details.className = "recent-meal-details";

        const name = document.createElement("strong");

        name.textContent = getDashboardMealName(meal);

        const type = document.createElement("small");

        type.textContent = getDashboardMealType(meal);

        details.appendChild(name);
        details.appendChild(type);

        const calories = document.createElement("strong");

        calories.className = "recent-meal-calories";

        calories.textContent =
            `${getDashboardMealCalories(meal)} kcal`;

        item.appendChild(details);
        item.appendChild(calories);

        container.appendChild(item);

    });

}


/* ---------------------------------------------------------
   9. REFRESH COMPLETE DASHBOARD
--------------------------------------------------------- */

function refreshDashboard() {

    updateCalorieCards();

    updateMacroProgress();

    updateNutritionChart();

    updateRecentMeals();

}


/* ---------------------------------------------------------
   10. DASHBOARD INITIALIZATION
--------------------------------------------------------- */

function initializeDashboard() {

    refreshDashboard();

    console.log(
        "NutriScan AI Dashboard initialized."
    );

}


/* ---------------------------------------------------------
   11. AUTOMATIC REFRESH EVENTS
--------------------------------------------------------- */

window.addEventListener("mealSaved", refreshDashboard);

window.addEventListener("mealsUpdated", refreshDashboard);

window.addEventListener("goalsUpdated", refreshDashboard);

window.addEventListener("storage", refreshDashboard);


/* ---------------------------------------------------------
   12. START DASHBOARD
--------------------------------------------------------- */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard
    );

} else {

    initializeDashboard();

}
