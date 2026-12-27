
let pyodideInstance = null;

// Load Python Environment
export async function loadPython() {

    if (pyodideInstance) {
        return pyodideInstance;
    }

    pyodideInstance = await loadPyodide();

    return pyodideInstance;
}


// Run Python Program
export async function runPythonCode(code, onOutput) {

    try {

        onOutput("Loading Python environment...\n");

        const pyodide = await loadPython();

        let output = "";
        let errors = "";

        // Capture print output
        pyodide.setStdout({
            batched: (text) => {
                output += text + "\n";
                onOutput(output);
            }
        });

        // Capture errors
        pyodide.setStderr({
            batched: (text) => {
                errors += text + "\n";
            }
        });

        // Browser input() support
        pyodide.globals.set("input", (message) => {

            const userInput = window.prompt(
                message || "Enter a value:"
            );

            return userInput === null ? "" : userInput;
        });

        // os.system("cls") is not supported in browser
        const browserCode = code.replace(
            /^\s*os\.system\(["']cls["']\)\s*$/gm,
            "# Screen clear is not available in browser"
        );

        output = "";

        await pyodide.runPythonAsync(browserCode);

        if (errors) {
            onOutput(output + errors);
        } else if (!output.trim()) {
            onOutput("Program executed successfully.\nNo output generated.");
        } else {
            onOutput(output + "\nProgram executed successfully.");
        }

        return true;

    } catch (error) {

        onOutput("ERROR:\n" + error.message);

        return false;
    }
}
