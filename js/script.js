
import { runPythonCode } from "./python-runner.js";


// HTML Elements
const assignmentList = document.getElementById("assignmentList");

const assignmentTitle = document.getElementById("assignmentTitle");

const assignmentBadge = document.getElementById("assignmentBadge");

const fileName = document.getElementById("fileName");

const codeEditor = document.getElementById("codeEditor");

const output = document.getElementById("output");

const codeStatus = document.getElementById("codeStatus");

const runBtn = document.getElementById("runBtn");

const copyBtn = document.getElementById("copyBtn");

const resetBtn = document.getElementById("resetBtn");

const clearBtn = document.getElementById("clearBtn");


// Assignment Information
const assignments = [];


// Add remaining assignments
for (let i = 1; i <= 20; i++) {

    assignments.push({
        id: i,
        title: `Python Assignment ${i}`
    });

}


// Current Assignment
let currentAssignment = null;

let originalCode = "";


// Show Assignments
function showAssignments() {

    assignmentList.innerHTML = "";

    assignments.forEach((assignment) => {

        const button = document.createElement("button");

        button.className = "assignment-item";

        button.innerHTML = `
            <span class="assignment-number">
                ${String(assignment.id).padStart(2, "0")}
            </span>

            <span>
                Assignment ${String(assignment.id).padStart(2, "0")}
            </span>
        `;

        button.addEventListener("click", () => {

            selectAssignment(assignment);

        });

        assignmentList.appendChild(button);

    });

}


// Select Assignment
async function selectAssignment(assignment) {

    currentAssignment = assignment;

    // Update active item
    document.querySelectorAll(".assignment-item").forEach((item, index) => {

        item.classList.toggle(
            "active",
            index === assignment.id - 1
        );

    });

    assignmentTitle.textContent = assignment.title;

    assignmentBadge.textContent =
        `Assignment ${String(assignment.id).padStart(2, "0")}`;

    fileName.textContent =
        `Assignment${assignment.id}.py`;

    codeEditor.value = "Loading Python code...";

    codeEditor.disabled = true;

    codeStatus.textContent = "Loading...";

    showOutput("Loading assignment...");

    try {

        const response = await fetch(
            `./ass/Assignment${assignment.id}.py`
        );

        if (!response.ok) {
            throw new Error("Python file not found.");
        }

        const code = await response.text();

        originalCode = code;

        codeEditor.value = code;

        codeEditor.disabled = false;

        codeStatus.textContent = "Code loaded successfully";

        showOutput("Assignment loaded. Click Run Code to execute.");

    } catch (error) {

        originalCode = "";

        codeEditor.value = "";

        codeStatus.textContent = "File unavailable";

        showOutput(
            `Unable to load Assignment ${assignment.id}.\n\n` +
            "Please check whether the Python file exists inside the python folder.",
            true
        );

    }

}


// Display Output
function showOutput(message, isError = false) {

    output.textContent = message;

    output.classList.toggle("output-error", isError);

}


// Run Button
runBtn.addEventListener("click", async () => {

    if (!currentAssignment) {

        showOutput("Please select an assignment first.", true);

        return;
    }

    const code = codeEditor.value;

    if (!code.trim()) {

        showOutput("No Python code available.", true);

        return;
    }

    runBtn.disabled = true;

    runBtn.textContent = "Running...";

    codeStatus.textContent = "Program executing...";

    showOutput("Running Python program...");

    const success = await runPythonCode(
        code,
        (result) => showOutput(result)
    );

    runBtn.disabled = false;

    runBtn.textContent = "▶ Run Code";

    codeStatus.textContent = success
        ? "Execution completed"
        : "Execution failed";

});


// Copy Button
copyBtn.addEventListener("click", async () => {

    if (!codeEditor.value.trim()) {

        showOutput("No code available to copy.", true);

        return;
    }

    try {

        await navigator.clipboard.writeText(codeEditor.value);

        copyBtn.textContent = "✓ Copied!";

        setTimeout(() => {

            copyBtn.textContent = "▢ Copy Code";

        }, 1500);

    } catch (error) {

        showOutput("Unable to copy code. Please use Ctrl+C.", true);

    }

});


// Reset Button
resetBtn.addEventListener("click", () => {

    if (!currentAssignment) return;

    codeEditor.value = originalCode;

    codeStatus.textContent = "Original code restored";

    showOutput("Code has been reset.");

});


// Clear Output
clearBtn.addEventListener("click", () => {

    showOutput("Output cleared.");

});


// Initialize Website
showAssignments();


// Automatically select first assignment
selectAssignment(assignments[0]);
