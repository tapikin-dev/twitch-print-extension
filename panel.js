const EBS_BASE_URL = "https://github.com/tapikin-dev/twitch-print-extension.git";
const TARGET_SKU = "print_250";

const statusEl = document.getElementById("status");
const imageUrlEl = document.getElementById("imageUrl");
const buyBtn = document.getElementById("buyBtn");
const clearBtn = document.getElementById("clearBtn");
const logEl = document.getElementById("log");

let auth = null;
let pendingImageUrl = null;

function log(msg) {
  logEl.textContent += "\n" + msg;
}

Twitch.ext.onAuthorized((a) => {
  auth = a;
  statusEl.textContent = "Authorized";
  buyBtn.disabled = false;
  clearBtn.disabled = false;
});

buyBtn.onclick = () => {
  const url = imageUrlEl.value.trim();
  if (!url) return;
  pendingImageUrl = url;
  statusEl.textContent = "Buying…";
  Twitch.ext.bits.useBits(TARGET_SKU);
};

clearBtn.onclick = () => {
  imageUrlEl.value = "";
  pendingImageUrl = null;
};

Twitch.ext.bits.onTransactionComplete(async (tx) => {
  statusEl.textContent = "Sending to backend…";

  await fetch(`${EBS_BASE_URL}/print/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-extension-jwt": auth.token
    },
    body: JSON.stringify({
      imageUrl: pendingImageUrl,
      transaction: tx
    })
  });

  statusEl.textContent = "Print queued!";
  pendingImageUrl = null;
});
