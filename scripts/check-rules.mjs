import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const scanTargets = [
    'src',
    'tests',
    'scripts',
    'server.js',
    'next.config.ts',
    'drizzle.config.ts',
    'public/sw.js',
];

const violations = [];

function walk(target) {
    if (!fs.existsSync(target)) {
        return;
    }
    const stat = fs.statSync(target);
    if (stat.isFile()) {
        checkFile(target);
        return;
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
        const fullPath = path.join(target, entry.name);
        if (entry.isDirectory()) {
            walk(fullPath);
            continue;
        }
        checkFile(fullPath);
    }
}

function checkFile(filePath) {
    const ext = path.extname(filePath);
    const rel = path.relative(rootDir, filePath);
    const allowedExt = ['.ts', '.tsx', '.js', '.mjs', '.css'];
    if (!allowedExt.includes(ext) || rel === 'scripts/check-rules.mjs') {
        return;
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, idx) => {
        const lineNo = idx + 1;
        const trimmed = line.trim();

        if (ext === '.tsx') {
            if (/\{\s*\/\*/.test(line) || /<!--/.test(line)) {
                violations.push(`${rel}:${lineNo} -> Forbidden JSX/HTML comment`);
            }
            if (/\sstyle\s*=\s*[\{"']/.test(line)) {
                violations.push(`${rel}:${lineNo} -> Forbidden inline style attribute`);
            }
        }

        if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.mjs') {
            if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('* ') || trimmed === '*/') {
                violations.push(`${rel}:${lineNo} -> Forbidden comment`);
            }
            const stripped = line.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '');
            if (/(?<!:)\/\//.test(stripped)) {
                violations.push(`${rel}:${lineNo} -> Forbidden inline slash comment`);
            }
        }

        if (ext === '.css') {
            const withoutStrings = line.replace(/(['"])(?:\\.|(?!\1).)*\1/g, '');
            if (/\/\*/.test(withoutStrings)) {
                violations.push(`${rel}:${lineNo} -> Forbidden CSS comment`);
            }
        }
    });
}

for (const target of scanTargets) {
    walk(path.join(rootDir, target));
}

if (violations.length > 0) {
    console.error('Rule check failed:');
    for (const v of violations) {
        console.error(`  - ${v}`);
    }
    process.exit(1);
}

console.log('Rule check passed: Zero Comments & Zero Inline Style verified.');
