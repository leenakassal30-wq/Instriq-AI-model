// INSTRIQ MODEL LINK
const MODEL_URL =
  "https://raw.githubusercontent.com/leenakassal30-wq/Instriq-AI-model/main/";

let model = null;

// CONNECT HTML ELEMENTS
const imageUpload = document.getElementById("imageUpload");
const preview = document.getElementById("preview");
const result = document.getElementById("result");

// LOAD THE TRAINED AI MODEL
async function loadModel() {
  try {
    result.textContent = "Loading INSTRIQ AI...";

    if (typeof tmImage === "undefined") {
      throw new Error("Teachable Machine library not loaded.");
    }

    model = await tmImage.load(
      MODEL_URL + "model.json",
      MODEL_URL + "metadata.json"
    );

    result.textContent =
      "INSTRIQ AI is ready! Upload an instrument image.";

    return model;

  } catch (error) {
    console.error("Model loading error:", error);

    result.textContent =
      "Model loading failed: " + error.message;

    return null;
  }
}

// START LOADING THE MODEL
const modelPromise = loadModel();

// IMAGE UPLOAD AND PREDICTION
imageUpload.addEventListener("change", async (event) => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    result.textContent = "Please upload a valid image.";
    return;
  }

  const imageURL = URL.createObjectURL(file);
  const img = new Image();

  img.onload = async () => {
    preview.innerHTML = "";

    img.style.maxWidth = "100%";
    img.style.maxHeight = "240px";
    img.style.borderRadius = "12px";

    preview.appendChild(img);

    try {
      result.textContent = "Analysing your instrument...";

      // Wait for the model if it is still loading
      const activeModel = model || await modelPromise;

      if (!activeModel) {
        result.textContent =
          "AI model could not load. Please refresh and try again.";

        URL.revokeObjectURL(imageURL);
        return;
      }

      const predictions = await activeModel.predict(img);

      predictions.sort(
        (a, b) => b.probability - a.probability
      );

      const best = predictions[0];

      result.textContent =
        "Prediction: " + best.className +
        " | Confidence: " +
        (best.probability * 100).toFixed(1) + "%";

    } catch (error) {
      console.error("Prediction error:", error);

      result.textContent =
        "Prediction failed: " + error.message;
    }

    URL.revokeObjectURL(imageURL);
  };

  img.onerror = () => {
    result.textContent = "Unable to open this image.";
    URL.revokeObjectURL(imageURL);
  };

  img.src = imageURL;
});
