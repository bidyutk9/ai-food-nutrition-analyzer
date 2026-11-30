
/* =========================================================
   AI FOOD & NUTRITION ANALYZER
   LOCAL STORAGE MANAGEMENT

   Created by BIDYUTSCREATIONS
   Create • Inspire • Grow
   ========================================================= */


/* =========================================================
   STORAGE CONFIGURATION
========================================================= */

const STORAGE_KEYS = {

    MEALS: "foodAnalyzerMeals",

    GOALS: "foodAnalyzerGoals",

    SETTINGS: "foodAnalyzerSettings",

    LANGUAGE: "foodAnalyzerLanguage"

};


/* =========================================================
   DEFAULT NUTRITION GOALS
========================================================= */

const DEFAULT_GOALS = {

    calories: 2000,

    protein: 100,

    carbs: 250,

    fat: 65

};


/* =========================================================
   GENERAL STORAGE FUNCTIONS
========================================================= */


/* Read data from LocalStorage */

function readStorage(key, fallback = null) {

    try {

        const storedData = localStorage.getItem(key);

        if (storedData === null) {

            return fallback;

        }

        return JSON.parse(storedData);

    } catch (error) {

        console.error("Storage read error:", error);

        return fallback;

    }

}


/* Write data to LocalStorage */

function writeStorage(key, data) {

    try {

        localStorage.setItem(key, JSON.stringify(data));

        return true;

    } catch (error) {

        console.error("Storage write error:", error);

        return false;

    }

}


/* Remove a storage item */

function removeStorage(key) {

    try {

        localStorage.removeItem(key);

        return true;

    } catch (error) {

        console.error("Storage removal error:", error);

        return false;

    }

}


/* =========================================================
   MEAL DATABASE
========================================================= */


/* Get all saved meals */

function getMeals() {

    const meals = readStorage(STORAGE_KEYS.MEALS, []);

    return Array.isArray(meals) ? meals : [];

}


/* Save all meals */

function saveMeals(meals) {

    if (!Array.isArray(meals)) {

        console.error("Meals must be an array.");

        return false;

    }

    return writeStorage(STORAGE_KEYS.MEALS, meals);

}


/* Generate unique meal ID */

function generateMealId() {

    if (window.crypto && typeof window.crypto.randomUUID === "function") {

        return window.crypto.randomUUID();

    }

    return "meal-" + Date.now() + "-" +
        Math.random().toString(36).substring(2, 10);

}


/* Create a standard meal object */

function createMealObject(mealData) {

    const now = new Date();

    return {

        id: generateMealId(),

        name: mealData.name || "My Meal",

        type: mealData.type || "lunch",

        date: mealData.date || now.toISOString().split("T")[0],

        createdAt: now.toISOString(),

        foods: Array.isArray(mealData.foods)
            ? mealData.foods
            : [],

        nutrition: {

            calories: Number(mealData.nutrition?.calories) || 0,

            protein: Number(mealData.nutrition?.protein) || 0,

            carbs: Number(mealData.nutrition?.carbs) || 0,

            fat: Number(mealData.nutrition?.fat) || 0,

            fiber: Number(mealData.nutrition?.fiber) || 0,

            sugar: Number(mealData.nutrition?.sugar) || 0

        }

    };

}


/* Add a new meal */

function addMeal(mealData) {

    if (!mealData || typeof mealData !== "object") {

        console.error("Invalid meal information.");

        return null;

    }

    const meals = getMeals();

    const newMeal = createMealObject(mealData);

    meals.push(newMeal);

    const saved = saveMeals(meals);

    if (!saved) {

        return null;

    }

    return newMeal;

}


/* Find one meal by ID */

function getMealById(mealId) {

    return getMeals().find(meal => meal.id === mealId) || null;

}


/* Update an existing meal */

function updateMeal(mealId, updatedData) {

    const meals = getMeals();

    const index = meals.findIndex(meal => meal.id === mealId);

    if (index === -1) {

        return false;

    }

    const oldMeal = meals[index];

    const updatedMeal = {

        ...oldMeal,

        ...updatedData,

        id: oldMeal.id,

        nutrition: {

            ...oldMeal.nutrition,

            ...(updatedData.nutrition || {})

        }

    };

    meals[index] = updatedMeal;

    return saveMeals(meals);

}


/* Delete a meal */

function deleteMeal(mealId) {

    const meals = getMeals();

    const updatedMeals = meals.filter(meal => meal.id !== mealId);

    if (updatedMeals.length === meals.length) {

        return false;

    }

    return saveMeals(updatedMeals);

}


/* Delete all meals */

function deleteAllMeals() {

    return saveMeals([]);

}


/* =========================================================
   DATE AND MEAL FILTER FUNCTIONS
========================================================= */


/* Get today's date in local time */

function getLocalDateString(date = new Date()) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


/* Get meals for a particular date */

function getMealsByDate(date) {

    return getMeals().filter(meal => meal.date === date);

}


/* Get today's meals */

function getTodayMeals() {

    return getMealsByDate(getLocalDateString());

}


/* Get meals by category */

function getMealsByType(type) {

    return getMeals().filter(meal => meal.type === type);

}


/* Get meals within a date range */

function getMealsByDateRange(startDate, endDate) {

    return getMeals().filter(meal => {

        return meal.date >= startDate && meal.date <= endDate;

    });

}


/* Search meals by name or food name */

function searchMeals(searchText) {

    const query = String(searchText || "").toLowerCase().trim();

    if (!query) {

        return getMeals();

    }

    return getMeals().filter(meal => {

        const mealName = String(meal.name || "").toLowerCase();

        const foodNames = (meal.foods || [])
            .map(food => String(food.name || "").toLowerCase())
            .join(" ");

        return mealName.includes(query) ||
            foodNames.includes(query);

    });

}


/* =========================================================
   DAILY NUTRITION TOTALS
========================================================= */


/* Get totals for a list of meals */

function calculateMealTotals(meals) {

    const totals = {

        calories: 0,

        protein: 0,

        carbs: 0,

        fat: 0,

        fiber: 0,

        sugar: 0

    };

    meals.forEach(meal => {

        const nutrition = meal.nutrition || {};

        Object.keys(totals).forEach(key => {

            totals[key] += Number(nutrition[key]) || 0;

        });

    });

    Object.keys(totals).forEach(key => {

        totals[key] = Math.round(totals[key] * 100) / 100;

    });

    return totals;

}


/* Get today's nutrition totals */

function getTodayNutritionTotals() {

    return calculateMealTotals(getTodayMeals());

}


/* Get nutrition totals for a specific date */

function getNutritionTotalsByDate(date) {

    return calculateMealTotals(getMealsByDate(date));

}


/* =========================================================
   NUTRITION GOALS
========================================================= */


/* Get saved goals */

function getGoals() {

    const savedGoals = readStorage(

        STORAGE_KEYS.GOALS,

        DEFAULT_GOALS

    );

    return {

        ...DEFAULT_GOALS,

        ...(savedGoals && typeof savedGoals === "object"
            ? savedGoals
            : {})

    };

}


/* Save nutrition goals */

function saveGoals(goals) {

    if (!goals || typeof goals !== "object") {

        return false;

    }

    const newGoals = {};

    const allowedFields = [

        "calories",

        "protein",

        "carbs",

        "fat"

    ];

    for (const field of allowedFields) {

        const value = Number(goals[field]);

        if (!Number.isFinite(value) || value <= 0) {

            console.error("Invalid goal:", field);

            return false;

        }

        newGoals[field] = value;

    }

    return writeStorage(STORAGE_KEYS.GOALS, newGoals);

}


/* Reset nutrition goals */

function resetGoals() {

    return writeStorage(STORAGE_KEYS.GOALS, DEFAULT_GOALS);

}


/* =========================================================
   APPLICATION SETTINGS
========================================================= */


/* Get application settings */

function getAppSettings() {

    return readStorage(STORAGE_KEYS.SETTINGS, {

        language: "en",

        dateFormat: "local"

    });

}


/* Save application settings */

function saveAppSettings(settings) {

    const oldSettings = getAppSettings();

    return writeStorage(

        STORAGE_KEYS.SETTINGS,

        {

            ...oldSettings,

            ...settings

        }

    );

}


/* =========================================================
   STORAGE INFORMATION
========================================================= */


/* Get number of saved meals */

function getMealCount() {

    return getMeals().length;

}


/* Get total storage information */

function getStorageSummary() {

    const meals = getMeals();

    const goals = getGoals();

    const totals = calculateMealTotals(meals);

    return {

        totalMeals: meals.length,

        totalCalories: totals.calories,

        goals: goals

    };

}


/* =========================================================
   CLEAR APPLICATION DATA
========================================================= */


/* Clear all application data */

function clearAllAppData() {

    try {

        localStorage.removeItem(STORAGE_KEYS.MEALS);

        localStorage.removeItem(STORAGE_KEYS.GOALS);

        localStorage.removeItem(STORAGE_KEYS.SETTINGS);

        /* Preserve the selected language */

        return true;

    } catch (error) {

        console.error("Unable to clear application data:", error);

        return false;

    }

}


/* =========================================================
   INITIALIZE DEFAULT DATA
========================================================= */

function initializeStorage() {

    if (localStorage.getItem(STORAGE_KEYS.MEALS) === null) {

        saveMeals([]);

    }

    if (localStorage.getItem(STORAGE_KEYS.GOALS) === null) {

        resetGoals();

    }

    if (localStorage.getItem(STORAGE_KEYS.SETTINGS) === null) {

        saveAppSettings({

            language: "en",

            dateFormat: "local"

        });

    }

}


/* Initialize storage when the page loads */

document.addEventListener("DOMContentLoaded", initializeStorage);
