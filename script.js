
/* =========================================================
   NUTRISCAN AI — MAIN APPLICATION CONTROLLER
   BIDYUTSCREATIONS
   Create • Inspire • Grow
========================================================= */


/* ---------------------------------------------------------
   1. PAGE CONFIGURATION
--------------------------------------------------------- */

const APP_PAGES = {

    dashboard: {
        titleKey: "dashboard",
        fallback: "Dashboard"
    },

    scanner: {
        titleKey: "scan",
        fallback: "Scan Meal"
    },

    meals: {
        titleKey: "meals",
        fallback: "My Meals"
    },

    reports: {
        titleKey: "reports",
        fallback: "Nutrition Reports"
    },

    goals: {
        titleKey: "goals",
        fallback: "My Goals"
    },

    settings: {
        titleKey: "settings",
        fallback: "Settings"
    }

};


/* ---------------------------------------------------------
   2. GET APPLICATION ELEMENTS
--------------------------------------------------------- */

function getAppElements() {

    return {

        sidebar: document.getElementById("sidebar"),

        menuToggle: document.getElementById("menuToggle"),

        pageTitle: document.getElementById("pageTitle"),

        navigationButtons: document.querySelectorAll(
            ".nav-item[data-page]"
        ),

        pageSections: document.querySelectorAll(".page"),

        pageLinks: document.querySelectorAll("[data-page-link]"),

        goalsForm: document.getElementById("goalsForm"),

        goalCalories: document.getElementById("goalCalories"),

        goalProtein: document.getElementById("goalProtein"),

        goalCarbs: document.getElementById("goalCarbs"),

        goalFat: document.getElementById("goalFat")

    };

}


/* ---------------------------------------------------------
   3. TRANSLATION HELPER
--------------------------------------------------------- */

function getAppTranslation(key, fallback) {

    if (typeof t === "function") {

        const translated = t(key);

        if (translated && translated !== key) {
            return translated;
        }

    }

    return fallback;

}


/* ---------------------------------------------------------
   4. SWITCH APPLICATION PAGE
--------------------------------------------------------- */

function showPage(pageName) {

    const elements = getAppElements();

    if (!APP_PAGES[pageName]) {

        console.warn("Unknown application page:", pageName);

        return;

    }

    // Display selected page.

    elements.pageSections.forEach(section => {

        section.classList.toggle(
            "active",
            section.id === pageName
        );

    });


    // Update active navigation button.

    elements.navigationButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );

    });


    // Update page heading.

    const pageConfig = APP_PAGES[pageName];

    if (elements.pageTitle) {

        elements.pageTitle.textContent =
            getAppTranslation(
                pageConfig.titleKey,
                pageConfig.fallback
            );

    }


    // Close mobile sidebar after navigation.

    if (elements.sidebar) {

        elements.sidebar.classList.remove("mobile-open");

    }


    // Refresh relevant page information.

    if (pageName === "dashboard") {

        if (typeof refreshDashboard === "function") {
            refreshDashboard();
        }

    }

    if (pageName === "meals") {

        if (typeof renderMealHistory === "function") {
            renderMealHistory();
        }

    }

    if (pageName === "goals") {

        loadGoalSettings();

    }

    if (pageName === "reports") {

        if (typeof updateWeeklyReport === "function") {
            updateWeeklyReport();
        }

    }

}


/* ---------------------------------------------------------
   5. INITIALIZE NAVIGATION
--------------------------------------------------------- */

function initializeNavigation() {

    const elements = getAppElements();

    elements.navigationButtons.forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.page);

        });

    });


    // Buttons that link to another page.

    elements.pageLinks.forEach(button => {

        button.addEventListener("click", () => {

            const targetPage = button.dataset.pageLink;

            showPage(targetPage);

        });

    });


    // Mobile sidebar button.

    if (elements.menuToggle && elements.sidebar) {

        elements.menuToggle.addEventListener("click", () => {

            elements.sidebar.classList.toggle("mobile-open");

        });

    }


    // Close sidebar when clicking outside it on mobile.

    document.addEventListener("click", event => {

        if (!elements.sidebar || !elements.menuToggle) {
            return;
        }

        const clickedInsideSidebar =
            elements.sidebar.contains(event.target);

        const clickedMenuButton =
            elements.menuToggle.contains(event.target);

        if (
            !clickedInsideSidebar &&
            !clickedMenuButton
        ) {

            elements.sidebar.classList.remove("mobile-open");

        }

    });

}


/* ---------------------------------------------------------
   6. LOAD DAILY NUTRITION GOALS
--------------------------------------------------------- */

function loadGoalSettings() {

    if (typeof getGoals !== "function") {
        return;
    }

    const goals = getGoals();

    const elements = getAppElements();

    if (elements.goalCalories) {

        elements.goalCalories.value =
            goals.calories ?? 2000;

    }

    if (elements.goalProtein) {

        elements.goalProtein.value =
            goals.protein ?? 100;

    }

    if (elements.goalCarbs) {

        elements.goalCarbs.value =
            goals.carbs ?? 250;

    }

    if (elements.goalFat) {

        elements.goalFat.value =
            goals.fat ?? 65;

    }

}


/* ---------------------------------------------------------
   7. SAVE DAILY NUTRITION GOALS
--------------------------------------------------------- */

function handleGoalsSubmission(event) {

    event.preventDefault();

    const elements = getAppElements();

    const calories = Number(
        elements.goalCalories.value
    );

    const protein = Number(
        elements.goalProtein.value
    );

    const carbs = Number(
        elements.goalCarbs.value
    );

    const fat = Number(
        elements.goalFat.value
    );


    // Validate values.

    if (
        !Number.isFinite(calories) ||
        !Number.isFinite(protein) ||
        !Number.isFinite(carbs) ||
        !Number.isFinite(fat) ||

        calories < 1 ||
        calories > 10000 ||

        protein < 0 ||
        protein > 1000 ||

        carbs < 0 ||
        carbs > 2000 ||

        fat < 0 ||
        fat > 1000
    ) {

        window.alert(
            "Please enter valid nutrition goals."
        );

        return;

    }


    const newGoals = {

        calories: calories,

        protein: protein,

        carbs: carbs,

        fat: fat

    };


    if (typeof saveGoals !== "function") {

        window.alert(
            "The nutrition storage module is unavailable."
        );

        return;

    }


    const saved = saveGoals(newGoals);

    if (saved === false) {

        window.alert(
            "Unable to save your nutrition goals."
        );

        return;

    }


    window.dispatchEvent(
        new Event("goalsUpdated")
    );


    if (typeof refreshDashboard === "function") {

        refreshDashboard();

    }


    window.alert(
        "Your nutrition goals have been saved successfully."
    );

}


/* ---------------------------------------------------------
   8. INITIALIZE GOAL SETTINGS
--------------------------------------------------------- */

function initializeGoalSettings() {

    const elements = getAppElements();

    loadGoalSettings();

    if (elements.goalsForm) {

        elements.goalsForm.addEventListener(
            "submit",
            handleGoalsSubmission
        );

    }

}


/* ---------------------------------------------------------
   9. INITIALIZE LANGUAGE DISPLAY
--------------------------------------------------------- */

function initializeAppLanguage() {

    /*
      translations.js handles language selection
      and saves the selected language.

      We only refresh the page heading here.
    */

    const languageSelect = document.getElementById(
        "languageSelect"
    );

    const settingsLanguage = document.getElementById(
        "settingsLanguage"
    );


    function refreshCurrentHeading() {

        const activePage = document.querySelector(
            ".page.active"
        );

        if (activePage) {

            showPage(activePage.id);

        }

    }


    if (languageSelect) {

        languageSelect.addEventListener(
            "change",
            refreshCurrentHeading
        );

    }

    if (settingsLanguage) {

        settingsLanguage.addEventListener(
            "change",
            refreshCurrentHeading
        );

    }

}


/* ---------------------------------------------------------
   10. INITIALIZE APPLICATION DATA
--------------------------------------------------------- */

function initializeApplicationData() {

    /*
      storage.js initializes browser storage.
      Refresh the dashboard and history using saved data.
    */

    if (typeof initializeStorage === "function") {

        initializeStorage();

    }

    if (typeof refreshDashboard === "function") {

        refreshDashboard();

    }

    if (typeof renderMealHistory === "function") {

        renderMealHistory();

    }

}


/* ---------------------------------------------------------
   11. APPLICATION STARTUP
--------------------------------------------------------- */

function initializeNutriScanApp() {

    console.log(
        "Starting NutriScan AI..."
    );


    initializeApplicationData();

    initializeNavigation();

    initializeGoalSettings();

    initializeAppLanguage();


    // Start on the dashboard.

    showPage("dashboard");


    console.log(
        "NutriScan AI initialized successfully."
    );

}


/* ---------------------------------------------------------
   12. START APPLICATION
--------------------------------------------------------- */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeNutriScanApp
    );

} else {

    initializeNutriScanApp();

}
