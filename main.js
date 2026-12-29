const response = await fetch("./locales/en.json");
if (!response.ok) {
    throw new Error(`Failed to load locales/en.json: ${response.status}`);
}

const data = await response.json();
const startNode = data.nodes.find(node => node.before === null);

if (!startNode) {
    throw new Error("No node found with before: null.");
}

const portraitImg = document.querySelector("#portrait-img");
const bgImg = document.querySelector("#bg-img");
const speakerName = document.querySelector("#speaker-name");
const dialogueText = document.querySelector("#dialogue-text");
const dialogueLayer = document.querySelector("#dialogue-layer");
const choicesLayer = document.querySelector("#choices-layer");

if (!portraitImg || !bgImg || !speakerName || !dialogueText || !dialogueLayer || !choicesLayer) {
    throw new Error("A required scene element was not found.");
}

let currentNode = startNode;

function renderNode(node) {
    portraitImg.src = node.portrait ?? "";
    portraitImg.alt = node.speaker ?? "";
    bgImg.src = node.bg ?? "";
    speakerName.textContent = node.speaker ?? "";
    dialogueText.textContent = node.text ?? "";
    choicesLayer.replaceChildren();

    for (const choice of node.choices ?? []) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = choice.text;
        button.addEventListener("click", () => {
            const nextNode = data.nodes.find(candidate => candidate.id === choice.after);
            if (!nextNode) {
                throw new Error(`No node found with id: ${choice.after}.`);
            }
            currentNode = nextNode;
            renderNode(currentNode);
        });
        choicesLayer.append(button);
    }
}

function advanceNode() {
    if (!currentNode.after) {
        return;
    }

    const nextNode = data.nodes.find(node => node.id === currentNode.after);
    if (!nextNode) {
        throw new Error(`No node found with id: ${currentNode.after}.`);
    }

    currentNode = nextNode;
    renderNode(currentNode);
}

dialogueLayer.addEventListener("click", advanceNode);
dialogueLayer.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        advanceNode();
    }
});
renderNode(currentNode);
