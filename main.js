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
let typingTimer;
let isTyping = false;
let typingCharacters = [];
// Milliseconds between characters.
const TYPEWRITER_DELAY_MS = 35;

function renderNode(node) {
    portraitImg.src = node.portrait ?? "";
    portraitImg.alt = node.speaker ?? "";
    bgImg.src = node.bg ?? "";
    speakerName.textContent = node.speaker ?? "";
    choicesLayer.replaceChildren();
    startTypewriter(node.text ?? "");
}

function startTypewriter(text) {
    clearTimeout(typingTimer);
    typingCharacters = Array.from(text, character => {
        const span = document.createElement("span");
        span.className = "dialogue-character";
        span.textContent = character;
        return span;
    });
    let index = 0;
    isTyping = typingCharacters.length > 0;
    dialogueText.replaceChildren(...typingCharacters);

    if (!isTyping) {
        renderChoices();
        return;
    }

    function typeNextCharacter() {
        typingCharacters[index].classList.add("is-visible");
        index += 1;

        if (index < typingCharacters.length) {
            typingTimer = setTimeout(typeNextCharacter, TYPEWRITER_DELAY_MS);
        } else {
            isTyping = false;
            typingCharacters = [];
            renderChoices();
        }
    }

    typingTimer = setTimeout(typeNextCharacter, TYPEWRITER_DELAY_MS);
}

function finishTypewriter() {
    clearTimeout(typingTimer);
    for (const character of typingCharacters) {
        character.classList.add("is-visible");
    }
    typingCharacters = [];
    isTyping = false;
    renderChoices();
}

function advanceNode() {
    // The first input reveals the whole line; the next one advances.
    if (isTyping) {
        finishTypewriter();
        return;
    }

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

function renderChoices() {
    for (const choice of currentNode.choices ?? []) {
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

dialogueLayer.addEventListener("click", advanceNode);
dialogueLayer.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        advanceNode();
    }
});
renderNode(currentNode);
