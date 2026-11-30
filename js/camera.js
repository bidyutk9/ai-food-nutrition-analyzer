
/* =========================================================
   AI FOOD & NUTRITION ANALYZER
   CAMERA AND IMAGE MANAGEMENT

   Created by BIDYUTSCREATIONS
   Create • Inspire • Grow
   ========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const CAMERA_CONFIG = {

    maxFileSize: 10 * 1024 * 1024, // 10 MB

    maxWidth: 1280,

    maxHeight: 1280,

    imageQuality: 0.85,

    allowedTypes: [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

};


/* =========================================================
   2. GLOBAL IMAGE VARIABLES
========================================================= */

let selectedFoodImage = null;

let selectedFoodImageFile = null;

let selectedFoodImageBase64 = null;


/* =========================================================
   3. GET HTML ELEMENTS
========================================================= */

function getCameraElements() {

    return {

        fileInput: document.getElementById("foodImageInput"),

        preview: document.getElementById("imagePreview"),

        uploadArea: document.querySelector(".upload-area"),

        status: document.getElementById("analysisStatus"),

        analyzeButton: document.getElementById("analyzeButton"),

        removeButton: document.getElementById("removeImageButton")

    };

}


/* =========================================================
   4. DISPLAY CAMERA STATUS
========================================================= */

function showCameraStatus(message, type = "") {

    const elements = getCameraElements();

    if (!elements.status) {

        console.log(message);

        return;

    }

    elements.status.textContent = message;

    elements.status.className = "";

    if (type) {

        elements.status.classList.add(type);

    }

}


/* =========================================================
   5. VALIDATE IMAGE FILE
========================================================= */

function validateImageFile(file) {

    if (!file) {

        return {

            valid: false,

            message: t("selectImageFirst")

        };

    }

    if (!CAMERA_CONFIG.allowedTypes.includes(file.type)) {

        return {

            valid: false,

            message: t("invalidImage")

        };

    }

    if (file.size > CAMERA_CONFIG.maxFileSize) {

        return {

            valid: false,

            message: t("imageTooLarge")

        };

    }

    return {

        valid: true,

        message: ""

    };

}


/* =========================================================
   6. LOAD IMAGE FROM FILE
========================================================= */

function loadImageFromFile(file) {

    return new Promise((resolve, reject) => {

        const objectURL = URL.createObjectURL(file);

        const image = new Image();

        image.onload = () => {

            URL.revokeObjectURL(objectURL);

            resolve(image);

        };

        image.onerror = () => {

            URL.revokeObjectURL(objectURL);

            reject(new Error("Unable to read the selected image."));

        };

        image.src = objectURL;

    });

}


/* =========================================================
   7. RESIZE IMAGE
========================================================= */

async function resizeFoodImage(file) {

    const image = await loadImageFromFile(file);

    let width = image.width;

    let height = image.height;

    const maxWidth = CAMERA_CONFIG.maxWidth;

    const maxHeight = CAMERA_CONFIG.maxHeight;

    const scale = Math.min(

        1,

        maxWidth / width,

        maxHeight / height

    );

    width = Math.round(width * scale);

    height = Math.round(height * scale);

    const canvas = document.createElement("canvas");

    canvas.width = width;

    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {

        throw new Error("Unable to process image.");

    }

    context.drawImage(image, 0, 0, width, height);

    return new Promise((resolve, reject) => {

        canvas.toBlob(

            blob => {

                if (!blob) {

                    reject(new Error("Image conversion failed."));

                    return;

                }

                resolve(blob);

            },

            "image/jpeg",

            CAMERA_CONFIG.imageQuality

        );

    });

}


/* =========================================================
   8. CONVERT IMAGE TO BASE64
========================================================= */

function imageBlobToBase64(blob) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => {

            const result = String(reader.result || "");

            const base64 = result.split(",")[1];

            if (!base64) {

                reject(new Error("Image conversion failed."));

                return;

            }

            resolve(base64);

        };

        reader.onerror = () => {

            reject(new Error("Unable to read image data."));

        };

        reader.readAsDataURL(blob);

    });

}


/* =========================================================
   9. CREATE PROCESSED IMAGE
========================================================= */

async function processFoodImage(file) {

    const validation = validateImageFile(file);

    if (!validation.valid) {

        throw new Error(validation.message);

    }

    const resizedBlob = await resizeFoodImage(file);

    const base64 = await imageBlobToBase64(resizedBlob);

    return {

        blob: resizedBlob,

        base64: base64,

        mimeType: "image/jpeg",

        size: resizedBlob.size,

        width: CAMERA_CONFIG.maxWidth,

        originalName: file.name

    };

}


/* =========================================================
   10. SHOW IMAGE PREVIEW
========================================================= */

function displayFoodImage(blob) {

    const elements = getCameraElements();

    if (!elements.preview) {

        return;

    }

    if (selectedFoodImage) {

        URL.revokeObjectURL(selectedFoodImage);

    }

    selectedFoodImage = URL.createObjectURL(blob);

    elements.preview.src = selectedFoodImage;

    elements.preview.alt = "Selected food photo";

    elements.preview.style.display = "block";

}


/* =========================================================
   11. HANDLE IMAGE SELECTION
========================================================= */

async function handleFoodImageSelection(file) {

    if (!file) {

        return;

    }

    showCameraStatus(t("loading"), "loading");

    try {

        const processedImage = await processFoodImage(file);

        selectedFoodImageFile = file;

        selectedFoodImageBase64 = processedImage.base64;

        displayFoodImage(processedImage.blob);

        showCameraStatus(

            "Image ready for AI analysis.",

            "success"

        );

        document.dispatchEvent(

            new CustomEvent("foodImageReady", {

                detail: {

                    file: file,

                    base64: processedImage.base64,

                    mimeType: processedImage.mimeType

                }

            })

        );

    } catch (error) {

        console.error("Image selection error:", error);

        clearSelectedFoodImage();

        showCameraStatus(error.message, "error");

    }

}


/* =========================================================
   12. CLEAR SELECTED IMAGE
========================================================= */

function clearSelectedFoodImage() {

    const elements = getCameraElements();

    selectedFoodImageFile = null;

    selectedFoodImageBase64 = null;

    if (selectedFoodImage) {

        URL.revokeObjectURL(selectedFoodImage);

        selectedFoodImage = null;

    }

    if (elements.preview) {

        elements.preview.removeAttribute("src");

        elements.preview.style.display = "none";

    }

    if (elements.fileInput) {

        elements.fileInput.value = "";

    }

    showCameraStatus("");

    document.dispatchEvent(

        new CustomEvent("foodImageCleared")

    );

}


/* =========================================================
   13. GET SELECTED IMAGE DATA
========================================================= */

function getSelectedFoodImage() {

    if (!selectedFoodImageBase64) {

        return null;

    }

    return {

        file: selectedFoodImageFile,

        base64: selectedFoodImageBase64,

        mimeType: "image/jpeg"

    };

}


/* =========================================================
   14. OPEN CAMERA OR FILE PICKER
========================================================= */

function openFoodCamera() {

    const elements = getCameraElements();

    if (!elements.fileInput) {

        console.error("Food image input not found.");

        return;

    }

    elements.fileInput.click();

}


/* =========================================================
   15. HANDLE CAMERA BUTTON
========================================================= */

function initializeCameraButtons() {

    const elements = getCameraElements();

    if (elements.fileInput) {

        elements.fileInput.addEventListener("change", event => {

            const file = event.target.files?.[0];

            if (file) {

                handleFoodImageSelection(file);

            }

        });

    }

    if (elements.removeButton) {

        elements.removeButton.addEventListener(

            "click",

            clearSelectedFoodImage

        );

    }

    const cameraButton = document.getElementById("cameraButton");

    if (cameraButton) {

        cameraButton.addEventListener("click", openFoodCamera);

    }

    const chooseButton = document.getElementById("chooseImageButton");

    if (chooseButton) {

        chooseButton.addEventListener("click", openFoodCamera);

    }

}


/* =========================================================
   16. DRAG AND DROP IMAGE UPLOAD
========================================================= */

function initializeDragAndDrop() {

    const elements = getCameraElements();

    const uploadArea = elements.uploadArea;

    if (!uploadArea) {

        return;

    }

    ["dragenter", "dragover"].forEach(eventName => {

        uploadArea.addEventListener(eventName, event => {

            event.preventDefault();

            event.stopPropagation();

            uploadArea.classList.add("drag-active");

        });

    });

    ["dragleave", "drop"].forEach(eventName => {

        uploadArea.addEventListener(eventName, event => {

            event.preventDefault();

            event.stopPropagation();

            uploadArea.classList.remove("drag-active");

        });

    });

    uploadArea.addEventListener("drop", event => {

        const file = event.dataTransfer?.files?.[0];

        if (file) {

            handleFoodImageSelection(file);

        }

    });

}


/* =========================================================
   17. RESET CAMERA MODULE
========================================================= */

function resetCameraModule() {

    clearSelectedFoodImage();

}


/* =========================================================
   18. INITIALIZE CAMERA SYSTEM
========================================================= */

function initializeCamera() {

    initializeCameraButtons();

    initializeDragAndDrop();

    console.log("Food camera system initialized.");

}


/* Initialize after page load */

document.addEventListener(

    "DOMContentLoaded",

    initializeCamera

);


/* Clean up temporary preview URL */

window.addEventListener("beforeunload", () => {

    if (selectedFoodImage) {

        URL.revokeObjectURL(selectedFoodImage);

    }

});
