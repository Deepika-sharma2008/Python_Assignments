
let pyodideInstance = null;

// Load Python Environment
export async function loadPython() {

    if (pyodideInstance) {
        return pyodideInstance;
    }

    pyodideInstance = await loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"
    });

    return pyodideInstance;
}


// Run Python Program
export async function runPythonCode(code, onOutput) {

    try {

        onOutput("Loading Python environment...\n");

        const pyodide = await loadPython();

        let output = "";

        pyodide.setStdout({
            batched: (text) => {
                output += text + "\n";
                onOutput(output);
            }
        });

        pyodide.setStderr({
            batched: (text) => {
                output += "ERROR: " + text + "\n";
                onOutput(output);
            }
        });

        // Support Python input()
        pyodide.setStdin({
            stdin: () => {
                return window.prompt("Enter a value:") ?? "";
            }
        });

        // Browser does not support os.system("cls")
        const browserCode = code.replace(
            /^\s*os\.system\(["']cls["']\)\s*$/gm,
            "# Screen clear is not available in browser"
        );

        output = "";

        await pyodide.runPythonAsync(browserCode);

        if (!output.trim()) {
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
