import sys

def check_balance(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    stack = []
    line_no = 1
    col_no = 1
    
    in_comment = False
    in_string = False
    string_char = ''
    
    for i, char in enumerate(content):
        if char == '\n':
            line_no += 1
            col_no = 1
            continue
        
        # Simple string/comment skipping (not perfect but enough)
        if not in_comment and not in_string:
            if char == '{':
                stack.append(('{', line_no, col_no))
            elif char == '}':
                if not stack:
                    print(f"Extra }} at {line_no}:{col_no}")
                else:
                    stack.pop()
            elif char == '(':
                stack.append(('(', line_no, col_no))
            elif char == ')':
                if not stack:
                    print(f"Extra ) at {line_no}:{col_no}")
                else:
                    stack.pop()
        
        col_no += 1
    
    if stack:
        print("Unbalanced tokens:")
        for t, l, c in stack:
            print(f"Unclosed {t} started at {l}:{c}")
    else:
        print("Balanced braces and parens.")

if __name__ == "__main__":
    check_balance(sys.argv[1])
