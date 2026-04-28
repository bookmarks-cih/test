/*
 * filesystem.js — Virtual filesystem for NeoTerminal
 * --------------------------------------------------
 * NOTE: This split is optional. The FS logic can stay inside index.html,
 * but having it here keeps the architecture clean and modular.
 *
 * Responsibilities:
 *   - Load filesystem from CSV
 *   - Represent it as an in-memory tree
 *   - Provide FS operations (ls, cd, cat, mkdir, rm, touch, write)
 *   - Export back to CSV
 */

const FileSystem = {

    tree: {},   // root directory object


    //---------------------------------------------------------
    // CSV Parsing / Serialization
    //---------------------------------------------------------

    loadFromCSV: (csv) => {
        FileSystem.tree = {};

        const lines = csv.trim().split("\n");

        for (const line of lines) {
            const [path, type, content] = line.split(",");

            FileSystem._createEntry(path, type, content || "");
        }
    },

    toCSV: () => {
        const rows = [];

        const walk = (node, currentPath) => {
            for (const name in node) {
                const entry = node[name];
                const fullPath = currentPath + "/" + name;

                if (entry.type === "dir") {
                    rows.push(`${fullPath},dir,`);
                    walk(entry.children, fullPath);
                } else {
                    const safeContent = entry.content.replace(/,/g, "\\,");
                    rows.push(`${fullPath},file,${safeContent}`);
                }
            }
        };

        walk(FileSystem.tree, "");
        return rows.join("\n");
    },


    //---------------------------------------------------------
    // Internal helpers
    //---------------------------------------------------------

    _createEntry: (path, type, content) => {
        const parts = path.split("/").filter(Boolean);
        let current = FileSystem.tree;

        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];

            if (!current[part]) {
                current[part] = {
                    type: i === parts.length - 1 ? type : "dir",
                    content: type === "file" && i === parts.length - 1 ? content : "",
                    children: {}
                };
            }

            current = current[part].children;
        }
    },

    _resolve: (cwd, target) => {
        if (!target || target === ".") return cwd;
        if (target === "..") return cwd.split("/").slice(0, -1).join("/") || "/";

        if (target.startsWith("/")) return target;

        return cwd === "/" ? "/" + target : cwd + "/" + target;
    },

    _getNode: (path) => {
        const parts = path.split("/").filter(Boolean);
        let current = FileSystem.tree;

        for (const part of parts) {
            if (!current[part]) return null;
            current = current[part].children;
        }

        return current;
    },

    _getEntry: (path) => {
        const parts = path.split("/").filter(Boolean);
        let current = FileSystem.tree;

        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (!current[part]) return null;

            if (i === parts.length - 1) return current[part];
            current = current[part].children;
        }

        return null;
    },


    //---------------------------------------------------------
    // Public FS operations
    //---------------------------------------------------------

    ls: (cwd) => {
        const node = FileSystem._getNode(cwd);
        if (!node) return ["Error: directory not found"];
        return Object.keys(node);
    },

    cd: (cwd, target) => {
        const newPath = FileSystem._resolve(cwd, target);
        const node = FileSystem._getNode(newPath);
        return node ? newPath : cwd;
    },

    cat: (cwd, filename) => {
        const path = FileSystem._resolve(cwd, filename);
        const entry = FileSystem._getEntry(path);

        if (!entry) return "Error: file not found";
        if (entry.type !== "file") return "Error: not a file";

        return entry.content;
    },

    mkdir: (cwd, name) => {
        const path = FileSystem._resolve(cwd, name);
        FileSystem._createEntry(path, "dir", "");
    },

    rm: (cwd, name) => {
        const path = FileSystem._resolve(cwd, name);
        const parts = path.split("/").filter(Boolean);

        let current = FileSystem.tree;
        for (let i = 0; i < parts.length - 1; i++) {
            if (!current[parts[i]]) return;
            current = current[parts[i]].children;
        }

        delete current[parts[parts.length - 1]];
    },

    touch: (cwd, name) => {
        const path = FileSystem._resolve(cwd, name);
        FileSystem._createEntry(path, "file", "");
    },

    write: (cwd, name, content) => {
        const path = FileSystem._resolve(cwd, name);
        FileSystem._createEntry(path, "file", content);
    }
};
