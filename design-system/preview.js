const foundations = {
  paper: "Paper uses a light, product-led foundation for studio and SaaS work.",
  ink: "Ink uses a dark-first foundation for developer tools and technical products.",
  gallery: "Gallery leaves room for photography, illustration, and product imagery.",
  linen: "Linen uses a warm editorial foundation for service and hospitality sites.",
  atmosphere: "Atmosphere uses a cinematic foundation for media-led experiences.",
};

const foundation = document.querySelector("#foundation");
const appearance = document.querySelector("#appearance");
const tokens = document.querySelector("#foundation-tokens");
const themeDescription = document.querySelector("#theme-description");

function setFoundation() {
  const selected = foundation.value;
  if (!Object.hasOwn(foundations, selected)) return;
  tokens.href = `${selected}/tokens.css`;
  themeDescription.textContent = foundations[selected];
}

function setAppearance() {
  if (appearance.value) {
    document.documentElement.dataset.theme = appearance.value;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

foundation.addEventListener("change", setFoundation);
appearance.addEventListener("change", setAppearance);

const workspaceForm = document.querySelector("#workspace-form");
const workspaceName = document.querySelector("#workspace-name");
const saveStatus = document.querySelector("#save-status");

workspaceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = workspaceName.value.trim();
  if (!name) {
    workspaceName.setCustomValidity("Enter a workspace name.");
    workspaceName.reportValidity();
    return;
  }
  saveStatus.hidden = false;
  saveStatus.textContent = `“${name}” is set for this preview.`;
});

workspaceName.addEventListener("input", () => {
  workspaceName.setCustomValidity("");
  saveStatus.hidden = true;
  saveStatus.textContent = "";
});

const exampleDialog = document.querySelector("#example-dialog");
document.querySelector("#open-dialog").addEventListener("click", () => {
  exampleDialog.showModal();
});
