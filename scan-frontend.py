import os, re, glob

frontend_dir = "D:/assingment-9/assignment-9/fixmate-client/src"
jsx_files = glob.glob(os.path.join(frontend_dir, "**/*.jsx")) + glob.glob(os.path.join(frontend_dir, "**/*.tsx"))

print(f"Found {len(jsx_files)} .jsx/.tsx files in frontend\n")

# Patterns to check for SSR unsafe calls
patterns = [
    (r'localStorage\.', 'localStorage access'),
    (r'sessionStorage\.', 'sessionStorage access'),
    (r'window\.', 'window access'),
]

checked = 0
for filepath in jsx_files:
    try:
        with open(filepath, 'r', errors='ignore') as f:
            content = f.read()
        lines = content.split('\n')
        found_issues = []
        for i, line in enumerate(lines, 1):
            for pattern, desc in patterns:
                if re.search(pattern, line) and not line.strip().startswith('//'):
                    # Filter out common safe patterns - only flag if not in a useEffect or client component
                    lower = line.lower()
                    # Skip if it's clearly in a useEffect
                    if 'useeffect' in lower or 'use_effect' in lower:
                        continue
                    # Skip if it's in a client component
                    if 'use client' in lower:
                        continue
                    # Skip if it's a type check or export
                    if 'as ' in lower and 'window' in lower:
                        continue
                    found_issues.append(f"Line {i}: {desc} - {line.strip()[:80]}")
        if found_issues:
            print(f"--- {filepath} ---")
            for issue in found_issues[:5]:
                print(issue)
        checked += 1
    except Exception as e:
        print(f"--- {filepath} --- Error: {e}")
    if checked >= 10:
        break

print(f"\nChecked {checked} files")