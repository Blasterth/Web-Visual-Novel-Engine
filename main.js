const response = await fetch("./locales/en.json");
if (!response.ok) {
    throw new Error(`Failed to load locales/en.json: ${response.status}`);
}

const data = await response.json();
const startNode = data.nodes.find(node => node.before === null);

if (!startNode) {
    throw new Error("No node found with before: null.");
}
if (!startNode.portrait) {
    throw new Error("The starting node has no portrait image path.");
}

const portraitImgValue = document.querySelector("#portrait-img");
if (!portraitImgValue) {
    throw new Error('Image element "#portrait-img" was not found.');
}

const bgImg = document.querySelector("#bg-img");
const speakerName = document.querySelector("#speaker-name");
const dialogueText = document.querySelector("#dialogue-text");

portraitImgValue.src = startNode.portrait ?? "";
portraitImgValue.alt = startNode.speaker ?? "";
bgImg.src = startNode.bg ?? "";
speakerName.textContent = startNode.speaker ?? "";
dialogueText.textContent = startNode.text ?? "";