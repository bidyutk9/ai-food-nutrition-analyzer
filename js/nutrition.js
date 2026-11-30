
/* =========================================================
   AI FOOD & NUTRITION ANALYZER
   NUTRITION CALCULATION ENGINE

   Created by BIDYUTSCREATIONS
   Create • Inspire • Grow
   ========================================================= */


/* =========================================================
   1. NUTRITION CONFIGURATION
========================================================= */

const NUTRITION_FIELDS = [
    "calories",
    "protein",
    "carbs",
    "fat",
    "fiber",
    "sugar"
];

const NUTRITION_UNITS = {
    calories: "kcal",
    protein: "g",
    carbs: "g",
    fat: "g",
    fiber: "g",
    sugar: "g"
};


/* =========================================================
   2. ROUNDING FUNCTION
========================================================= */

function roundNutrition(value, decimals = 2) {

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return 0;
    }

    const multiplier = Math.pow(10, decimals);

    return Math.round((number + Number.EPSILON) * multiplier)
        / multiplier;
}


/* =========================================================
   3. NORMALIZE NUTRITION DATA
========================================================= */

/*
Expected input:

{
    calories: 130,
    protein: 2.7,
    carbs: 28.2,
    fat: 0.3,
    fiber: 0.4,
    sugar: 0.1
}

Values represent nutrition per 100 grams.
*/

function normalizeNutritionData(data = {}) {

    const source = data.nutrition || data;

    return {

        calories: Math.max(
            0,
            Number(source.calories ?? source.energyKcal ?? 0) || 0
        ),

        protein: Math.max(
            0,
            Number(source.protein ?? source.protein_g ?? 0) || 0
        ),

        carbs: Math.max(
            0,
            Number(source.carbs ?? source.carbohydrates ?? source.carbohydrate_g ?? 0) || 0
        ),

        fat: Math.max(
            0,
            Number(source.fat ?? source.fat_g ?? 0) || 0
        ),

        fiber: Math.max(
            0,
            Number(source.fiber ?? source.fiber_g ?? 0) || 0
        ),

        sugar: Math.max(
            0,
            Number(source.sugar ?? source.sugar_g ?? 0) || 0
        )

    };

}


/* =========================================================
   4. VALIDATE FOOD QUANTITY
========================================================= */

function validateFoodQuantity(quantity) {

    const grams = Number(quantity);

    return Number.isFinite(grams) &&
        grams > 0 &&
        grams <= 10000;

}


/* =========================================================
   5. CALCULATE NUTRITION FROM 100G VALUES
========================================================= */

/*
Example:

Food nutrition per 100g:
Calories = 130

Serving size:
150g

Result:
195 kcal
*/

function scaleNutritionFromPer100g(nutritionPer100g, quantity) {

    if (!validateFoodQuantity(quantity)) {

        throw new Error("Invalid food quantity. Enter a value between 1 and 10000 grams.");

    }

    const nutrition = normalizeNutritionData(nutritionPer100g);

    const multiplier = Number(quantity) / 100;

    const result = {};

    NUTRITION_FIELDS.forEach(field => {

        result[field] = roundNutrition(
            nutrition[field] * multiplier
        );

    });

    return result;

}


/* =========================================================
   6. CALCULATE ONE FOOD ITEM
========================================================= */

/*
Food item structure:

{
    name: "Cooked rice",
    quantity: 150,

    nutritionPer100g: {
        calories: 130,
        protein: 2.7,
        carbs: 28.2,
        fat: 0.3,
        fiber: 0.4,
        sugar: 0.1
    }
}
*/

function calculateFoodNutrition(food) {

    if (!food || typeof food !== "object") {

        throw new Error("Invalid food item.");

    }

    const quantity = Number(food.quantity ?? food.grams);

    if (!validateFoodQuantity(quantity)) {

        throw new Error("Please enter a valid serving size.");

    }

    const nutritionSource =
        food.nutritionPer100g ||
        food.per100g ||
        food.nutrition ||
        {};

    const nutrition = scaleNutritionFromPer100g(
        nutritionSource,
        quantity
    );

    return {

        name: String(food.name || "Unknown food"),

        quantity: quantity,

        unit: "g",

        nutritionPer100g: normalizeNutritionData(nutritionSource),

        nutrition: nutrition

    };

}


/* =========================================================
   7. CALCULATE TOTAL MEAL NUTRITION
========================================================= */

function calculateNutritionTotals(foodItems) {

    const totals = {

        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0

    };

    if (!Array.isArray(foodItems)) {

        return totals;

    }

    foodItems.forEach(food => {

        try {

            let nutrition;

            /*
            If already calculated, use the saved nutrition.
            Otherwise calculate from per-100g values.
            */

            if (food.nutrition && food.quantity !== undefined) {

                nutrition = normalizeNutritionData(food.nutrition);

            } else {

                nutrition = calculateFoodNutrition(food).nutrition;

            }

            NUTRITION_FIELDS.forEach(field => {

                totals[field] += nutrition[field];

            });

        } catch (error) {

            console.warn(
                "Skipping invalid food item:",
                food,
                error.message
            );

        }

    });

    NUTRITION_FIELDS.forEach(field => {

        totals[field] = roundNutrition(totals[field]);

    });

    return totals;

}


/* =========================================================
   8. CALCULATE COMPLETE MEAL
========================================================= */

function calculateCompleteMeal(foodItems) {

    const calculatedFoods = [];

    if (!Array.isArray(foodItems)) {

        throw new Error("Food items must be provided as an array.");

    }

    foodItems.forEach(food => {

        calculatedFoods.push(
            calculateFoodNutrition(food)
        );

    });

    return {

        foods: calculatedFoods,

        nutrition: calculateNutritionTotals(calculatedFoods)

    };

}


/* =========================================================
   9. ADD TWO NUTRITION OBJECTS
========================================================= */

function addNutrition(first = {}, second = {}) {

    const a = normalizeNutritionData(first);

    const b = normalizeNutritionData(second);

    const result = {};

    NUTRITION_FIELDS.forEach(field => {

        result[field] = roundNutrition(
            a[field] + b[field]
        );

    });

    return result;

}


/* =========================================================
   10. SUBTRACT NUTRITION VALUES
========================================================= */

function subtractNutrition(target = {}, consumed = {}) {

    const a = normalizeNutritionData(target);

    const b = normalizeNutritionData(consumed);

    const result = {};

    NUTRITION_FIELDS.forEach(field => {

        result[field] = roundNutrition(
            Math.max(0, a[field] - b[field])
        );

    });

    return result;

}


/* =========================================================
   11. CALCULATE GOAL PROGRESS
========================================================= */

function calculateGoalProgress(consumed, target) {

    const consumedValue = Number(consumed) || 0;

    const targetValue = Number(target) || 0;

    if (targetValue <= 0) {

        return 0;

    }

    return Math.min(
        100,
        roundNutrition(
            (consumedValue / targetValue) * 100
        )
    );

}


/* =========================================================
   12. GET REMAINING NUTRITION
========================================================= */

function getRemainingNutrition(consumed = {}, goals = {}) {

    return subtractNutrition(goals, consumed);

}


/* =========================================================
   13. FORMAT NUTRITION VALUES
========================================================= */

function formatNutritionValue(field, value) {

    const number = roundNutrition(value);

    const unit = NUTRITION_UNITS[field] || "";

    return `${number} ${unit}`.trim();

}


/* =========================================================
   14. FORMAT CALORIES
========================================================= */

function formatCalories(value) {

    return `${Math.round(Number(value) || 0)} kcal`;

}


/* =========================================================
   15. GET NUTRITION SUMMARY
========================================================= */

function getNutritionSummary(nutrition) {

    const data = normalizeNutritionData(nutrition);

    return [

        {
            key: "calories",
            label: t("calories"),
            value: formatNutritionValue("calories", data.calories)
        },

        {
            key: "protein",
            label: t("protein"),
            value: formatNutritionValue("protein", data.protein)
        },

        {
            key: "carbs",
            label: t("carbs"),
            value: formatNutritionValue("carbs", data.carbs)
        },

        {
            key: "fat",
            label: t("fat"),
            value: formatNutritionValue("fat", data.fat)
        },

        {
            key: "fiber",
            label: t("fiber"),
            value: formatNutritionValue("fiber", data.fiber)
        },

        {
            key: "sugar",
            label: t("sugar"),
            value: formatNutritionValue("sugar", data.sugar)
        }

    ];

}


/* =========================================================
   16. VALIDATE FOOD ITEM
========================================================= */

function validateFoodItem(food) {

    const errors = [];

    if (!food || typeof food !== "object") {

        return {
            valid: false,
            errors: ["Invalid food information."]
        };

    }

    if (!String(food.name || "").trim()) {

        errors.push("Food name is required.");

    }

    const quantity = Number(food.quantity ?? food.grams);

    if (!validateFoodQuantity(quantity)) {

        errors.push("Serving size must be between 1 and 10000 grams.");

    }

    const nutritionSource =
        food.nutritionPer100g ||
        food.per100g ||
        food.nutrition;

    if (!nutritionSource || typeof nutritionSource !== "object") {

        errors.push("Nutrition information is missing.");

    }

    return {

        valid: errors.length === 0,

        errors: errors

    };

}


/* =========================================================
   17. EXAMPLE NUTRITION CALCULATION
========================================================= */

/*
This is a test example only.

Cooked rice per 100 grams:
Calories: 130
Protein: 2.7g
Carbohydrates: 28.2g
Fat: 0.3g
Fiber: 0.4g
Sugar: 0.1g

Serving size: 150 grams
*/

function testNutritionCalculation() {

    const exampleFood = {

        name: "Cooked rice",

        quantity: 150,

        nutritionPer100g: {

            calories: 130,

            protein: 2.7,

            carbs: 28.2,

            fat: 0.3,

            fiber: 0.4,

            sugar: 0.1

        }

    };

    const result = calculateFoodNutrition(exampleFood);

    console.log("Nutrition calculation test:");

    console.table(result);

    return result;

}


/* =========================================================
   18. INITIALIZE NUTRITION ENGINE
========================================================= */

function initializeNutritionEngine() {

    console.log("Nutrition calculation engine initialized.");

}


/* Initialize after the page loads */

document.addEventListener(
    "DOMContentLoaded",
    initializeNutritionEngine
);
