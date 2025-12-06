
let xrSession = null;
let model;

async function loadModel() {
  model = await mobilenet.load();
  console.log("Model loaded!");
}

async function startAR() {
  if (!navigator.xr) {
    alert("WebXR not supported");
    return;
  }

  xrSession = await navigator.xr.requestSession("immersive-ar", {
    requiredFeatures: ["hit-test", "dom-overlay", "camera-access"],
    domOverlay: { root: document.body }
  });

  const glCanvas = document.createElement("canvas");
  const gl = glCanvas.getContext("webgl", { xrCompatible: true });
  const renderer = new XRWebGLBinding(xrSession, gl);

  xrSession.requestAnimationFrame(onXRFrame);
}

async function onXRFrame(time, frame) {
  xrSession.requestAnimationFrame(onXRFrame);

  const camera = frame.camera;
  if (!camera) return;

  const image = camera.getCameraImage(frame);
  if (!image) return;

  const prediction = await model.classify(image);
  if (prediction?.length > 0) {
    const label = prediction[0].className;
    document.getElementById("ui").innerHTML = `<h1>${label}</h1>`;
  }
}

document.getElementById("enter-ar").onclick = startAR;
loadModel();
