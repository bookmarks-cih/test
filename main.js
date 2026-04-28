/*
 * backend.js — Minimal backend module for NeoTerminal
 * ---------------------------------------------------
 * Replaces the old GitHub API module with a simple PHP backend.
 * Works with:
 *   - read.php  → returns filesystem.csv
 *   - write.php → updates filesystem.csv
 *
 * No Base64, no SHA, no JSON, no dependencies.
 * Pure text in, pure text out.
 */

const Backend = {

    // Fetch the CSV filesystem from the backend
    read: async () => {
        try {
            const response = await fetch("/read.php", {
                method: "GET",
                headers: {
                    "Cache-Control": "no-cache"
                }
            });

            if (!response.ok) {
                throw new Error("Backend read error: " + response.status);
            }

            return await response.text();

        } catch (err) {
            console.error("[Backend.read] Error:", err);
            throw err;
        }
    },


    // Write the updated CSV filesystem to the backend
    write: async (csvString) => {
        try {
            const response = await fetch("/write.php", {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain"
                },
                body: csvString
            });

            if (!response.ok) {
                throw new Error("Backend write error: " + response.status);
            }

            return await response.text();

        } catch (err) {
            console.error("[Backend.write] Error:", err);
            throw err;
        }
    }
};
