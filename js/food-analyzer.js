/* =========================================================
   NUTRISCAN AI — FOOD ANALYZER
   BIDYUTSCREATIONS
   AI photo recognition + manual food correction
========================================================= */

/*
  IMPORTANT:
  We will replace this placeholder with your Cloudflare
  Worker URL after deploying the backend.

  Example:
  https://nutriscan-api.YOUR-SUBDOMAIN.workers.dev
*/

const FOOD_ANALYZER_API_URL = "https://nutriscan-api.bidyutk9.workers.dev";


/* ---------------------------------------------------------
   1. MODULE STATE
--------------------------------------------------------- */

let analyzerImageBase64 = "";
let analyzerImageMimeType = "image/jpeg";
let pendingFoodItems = [];

window.pendingFoodItems = pendingFoodItems;


/* ---------------------------------------------------------
   2. GET HTML ELEMENTS
--------------------------------------------------------- */

function getFoodAnalyzerElements() {

    return {
        imageInput: document.getElementById("mealImage"),
        uploadButton: document.getElementById("uploadButton"),
        cameraButton: document.getElementById("cameraButton"),
        imagePreview: document.getElementById("imagePreview"),
        uploadPlaceholder: document.getElementById("uploadPlaceholder"),
        uploadArea: document.getElementById("uploadArea"),
        analyzeButton: document.getElementById("analyzeButton"),
        analysisStatus: document.getElementById("analysisStatus"),
        analysisResults: document.getElementById("analysisResults"),
        detectedFoods: document.getElementById("detectedFoods"),
        saveMealButton: document.getElementById("saveMealButton")
    };

}


/* ---------------------------------------------------------
   3. DISPLAY STATUS MESSAGES
--------------------------------------------------------- */

function showAnalyzerStatus(message, type = "info") {

    const elements = getFoodAnalyzerElements();

    if (!elements.analysisStatus) return;

    elements.analysisStatus.textContent = message;

    elements.analysisStatus.className = "analysis-status " + type;

}


/* ---------------------------------------------------------
   4. CONVERT IMAGE TO BASE64
--------------------------------------------------------- */

function convertImageToBase64(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => {

            const result = reader.result;

            if (typeof result !== "string") {
                reject(new Error("Unable to read the image."));
                return;
            }

            const base64 = result.split(",")[1];

            if (!base64) {
                reject(new Error("Invalid image format."));
                return;
            }

            resolve({
                base64: base64,
                mimeType: file.type || "image/jpeg"
            });

        };

        reader.onerror = () => {
            reject(new Error("Image reading failed."));
        };

        reader.readAsDataURL(file);

    });

}


/* ---------------------------------------------------------
   5. HANDLE SELECTED FOOD IMAGE
--------------------------------------------------------- */

async function handleAnalyzerImage(file) {

    const elements = getFoodAnalyzerElements();

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        showAnalyzerStatus(
            "Please select a JPG, PNG or WEBP image.",
            "error"
        );

        return;
    }

    if (file.size > 10 * 1024 * 1024) {

        showAnalyzerStatus(
            "Image size must be less than 10 MB.",
            "error"
        );

        return;
    }

    try {

        showAnalyzerStatus("Preparing your food photograph...", "info");

        const imageData = await convertImageToBase64(file);

        analyzerImageBase64 = imageData.base64;
        analyzerImageMimeType = imageData.mimeType;

        if (elements.imagePreview) {

            const imageURL = URL.createObjectURL(file);

            if (elements.imagePreview.dataset.previewUrl) {
                URL.revokeObjectURL(
                    elements.imagePreview.dataset.previewUrl
                );
            }

            elements.imagePreview.src = imageURL;
            elements.imagePreview.dataset.previewUrl = imageURL;
            elements.imagePreview.hidden = false;

        }

        if (elements.uploadPlaceholder) {
            elements.uploadPlaceholder.hidden = true;
        }

        if (elements.analyzeButton) {
            elements.analyzeButton.disabled = false;
        }

        if (elements.analysisResults) {
            elements.analysisResults.hidden = true;
        }

        if (elements.saveMealButton) {
            elements.saveMealButton.disabled = true;
        }

        pendingFoodItems = [];
        window.pendingFoodItems = pendingFoodItems;

        showAnalyzerStatus(
            "Photograph ready. You can now analyse your meal.",
            "success"
        );

    } catch (error) {

        console.error("Image preparation error:", error);

        showAnalyzerStatus(
            "Unable to prepare this image. Please try another photograph.",
            "error"
        );

    }

}


/* ---------------------------------------------------------
   6. ASK AI TO IDENTIFY FOOD
--------------------------------------------------------- */

async function analyzeFoodImage() {

    const elements = getFoodAnalyzerElements();

    if (!analyzerImageBase64) {

        showAnalyzerStatus(
            "Please choose a food photograph first.",
            "error"
        );

        return;
    }

    if (
        !FOOD_ANALYZER_API_URL ||
        FOOD_ANALYZER_API_URL === "YOUR_CLOUDFLARE_WORKER_URL"
    ) {

        showAnalyzerStatus(
            "AI backend is not connected yet. We will configure it in the next backend setup steps.",
            "error"
        );

        return;
    }

    try {

        elements.analyzeButton.disabled = true;
        elements.analyzeButton.textContent = "Analysing...";

        showAnalyzerStatus(
            "AI is examining your food photograph. Please wait...",
            "info"
        );

        const response = await fetch(
            FOOD_ANALYZER_API_URL + "/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    imageBase64: analyzerImageBase64,

                    mimeType: analyzerImageMimeType

                })

            }
        );

        const result = await response.json();

        if (!response.ok) {
            console.error("Food analysis error:", result);

            throw new Error(
                result.details ||
                result.error ||
                "Food analysis failed."
            );
        }

        if (
            !result.foods ||
            !Array.isArray(result.foods) ||
            result.foods.length === 0
        ) {

            throw new Error(
                "No food items were identified. Please try another photograph."
            );

        }

        pendingFoodItems = result.foods.map((food, index) => {

            return {

                id: "food-" + (index + 1),

                name: String(food.name || "Unknown food"),

                quantity: Number(food.estimated_quantity_g) || 100,

                confidence: food.confidence || "Not provided",

                notes: String(food.notes || "")

            };

        });

        window.pendingFoodItems = pendingFoodItems;

        displayDetectedFoods();

        elements.analysisResults.hidden = false;

        if (elements.saveMealButton) {
            elements.saveMealButton.disabled = true;
        }

        showAnalyzerStatus(
            "Food identification completed. Please review the food names and quantities.",
            "success"
        );

    } catch (error) {

        console.error("Food analysis error:", error);

        showAnalyzerStatus(
            error.message || "Something went wrong during food analysis.",
            "error"
        );

    } finally {

        elements.analyzeButton.disabled = false;
        elements.analyzeButton.textContent = "✨ Analyse My Meal";

    }

}


/* ---------------------------------------------------------
   7. SAFELY DISPLAY DETECTED FOOD ITEMS
--------------------------------------------------------- */

function escapeFoodText(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


function displayDetectedFoods() {

    const elements = getFoodAnalyzerElements();

    if (!elements.detectedFoods) return;

    if (pendingFoodItems.length === 0) {

        elements.detectedFoods.textContent =
            "No food items detected.";

        return;

    }

    elements.detectedFoods.innerHTML = pendingFoodItems.map(
        (food, index) => {

            return `

                <div class="detected-food-item">

                    <div class="detected-food-heading">

                        <strong>Food ${index + 1}</strong>

                    </div>

                    <label>
                        Food name

                        <input
                            type="text"
                            class="detected-food-name"
                            data-index="${index}"
                            value="${escapeFoodText(food.name)}"
                            placeholder="Enter food name"
                        >
                    </label>

                    <label>
                        Serving quantity (grams)

                        <input
                            type="number"
                            class="detected-food-quantity"
                            data-index="${index}"
                            value="${food.quantity}"
                            min="1"
                            max="5000"
                            step="1"
                        >
                    </label>

                    <p class="food-confidence">
                        AI confidence: ${escapeFoodText(food.confidence)}
                    </p>

                    ${
                        food.notes
                            ? `<p class="food-notes">${escapeFoodText(food.notes)}</p>`
                            : ""
                    }

                </div>

            `;

        }
    ).join("");

    attachFoodCorrectionListeners();

}


/* ---------------------------------------------------------
   8. ALLOW MANUAL CORRECTION
--------------------------------------------------------- */

function attachFoodCorrectionListeners() {

    const elements = getFoodAnalyzerElements();

    if (!elements.detectedFoods) return;

    const nameInputs = elements.detectedFoods.querySelectorAll(
        ".detected-food-name"
    );

    const quantityInputs = elements.detectedFoods.querySelectorAll(
        ".detected-food-quantity"
    );

    nameInputs.forEach(input => {

        input.addEventListener("input", function () {

            const index = Number(this.dataset.index);

            if (!pendingFoodItems[index]) return;

            pendingFoodItems[index].name = this.value;

            window.pendingFoodItems = pendingFoodItems;

        });

    });

    quantityInputs.forEach(input => {

        input.addEventListener("input", function () {

            const index = Number(this.dataset.index);

            if (!pendingFoodItems[index]) return;

            pendingFoodItems[index].quantity =
                Number(this.value);

            window.pendingFoodItems = pendingFoodItems;

        });

    });

}


/* ---------------------------------------------------------
   9. INITIALIZE FOOD ANALYZER
--------------------------------------------------------- */

function initializeFoodAnalyzer() {

    const elements = getFoodAnalyzerElements();

    if (!elements.imageInput) {
        console.error("Food image input was not found.");
        return;
    }

    /*
      Choose Image button
    */

    if (elements.uploadButton) {

        elements.uploadButton.addEventListener("click", () => {

            elements.imageInput.removeAttribute("capture");

            elements.imageInput.click();

        });

    }


    /*
      Camera button
    */

    if (elements.cameraButton) {

        elements.cameraButton.addEventListener("click", () => {

            elements.imageInput.setAttribute(
                "capture",
                "environment"
            );

            elements.imageInput.click();

        });

    }


    /*
      Image selection
    */

    elements.imageInput.addEventListener("change", async event => {

        const file = event.target.files[0];

        if (file) {
            await handleAnalyzerImage(file);
        }

    });


    /*
      Analyse button
    */

    if (elements.analyzeButton) {

        elements.analyzeButton.addEventListener(
            "click",
            analyzeFoodImage
        );

    }


    /*
      Drag and drop image support
    */

    if (elements.uploadArea) {

        elements.uploadArea.addEventListener("dragover", event => {

            event.preventDefault();

            elements.uploadArea.classList.add("drag-over");

        });

        elements.uploadArea.addEventListener("dragleave", () => {

            elements.uploadArea.classList.remove("drag-over");

        });

        elements.uploadArea.addEventListener("drop", async event => {

            event.preventDefault();

            elements.uploadArea.classList.remove("drag-over");

            const file = event.dataTransfer.files[0];

            if (file) {
                await handleAnalyzerImage(file);
            }

        });

    }

}


/* ---------------------------------------------------------
   10. START MODULE
--------------------------------------------------------- */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeFoodAnalyzer
    );

} else {

    initializeFoodAnalyzer();

}
