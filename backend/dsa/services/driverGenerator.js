// Driver generator: turns a problem spec into starter code for the
// user and a hidden driver that runs the user's function.
//
// How it works, in simple words:
// - Input is sent as one JSON array of arguments, e.g. [[2,7,11,15], 9]
// - The driver reads that input, calls the user's function with those
//   arguments, and prints __ANSWER__ followed by the answer as JSON,
//   e.g. __ANSWER__[0,1]. The marker matters: if the user's code has
//   debug prints, the judge takes only the text after the LAST
//   __ANSWER__, so debug prints can never break a correct answer.
// - To build the driver we loop over spec.params. Every param type
//   has one ready-made "reader" line per language (see READERS below).
//   The return type has one ready-made "printer" line (PRINTERS).
// So a new problem only needs a spec. No driver is written by hand.
//
// DSA mode supports Java, Python, JavaScript and C++. C is left out
// because returning arrays in C needs pointers + size parameters,
// which makes starter code confusing for beginners.

const DSA_LANGUAGES = ["java", "python", "javascript", "cpp"];

// How each spec type is written in each language.
const TYPE_NAMES = {
  java: { int: "int", string: "String", bool: "boolean", "int[]": "int[]", "string[]": "String[]" },
  cpp: { int: "int", string: "string", bool: "bool", "int[]": "vector<int>", "string[]": "vector<string>" },
};

// Default return value so starter code compiles before the user writes logic.
const DEFAULT_RETURN = {
  java: { int: "0", string: '""', bool: "false", "int[]": "new int[0]", "string[]": "new String[0]" },
  cpp: { int: "0", string: '""', bool: "false", "int[]": "{}", "string[]": "{}" },
};

// One reader line per type. "arg0", "arg1"... are the variable names,
// parts[0], parts[1]... are the JSON pieces of the input.
const READERS = {
  java: {
    int: (name, part) => `int ${name} = Integer.parseInt(${part}.trim());`,
    string: (name, part) => `String ${name} = unquote(${part});`,
    bool: (name, part) => `boolean ${name} = Boolean.parseBoolean(${part}.trim());`,
    "int[]": (name, part) => `int[] ${name} = parseIntArray(${part});`,
    "string[]": (name, part) => `String[] ${name} = parseStringArray(${part});`,
  },
  cpp: {
    int: (name, part) => `int ${name} = stoi(${part});`,
    string: (name, part) => `string ${name} = unquote(${part});`,
    bool: (name, part) => `bool ${name} = (${part}.find("true") != string::npos);`,
    "int[]": (name, part) => `vector<int> ${name} = parseIntArray(${part});`,
    "string[]": (name, part) => `vector<string> ${name} = parseStringArray(${part});`,
  },
};

// One printer line per return type.
const PRINTERS = {
  java: {
    int: "System.out.println(answer);",
    string: "System.out.println(quote(answer));",
    bool: "System.out.println(answer);",
    "int[]": "System.out.println(printIntArray(answer));",
    "string[]": "System.out.println(printStringArray(answer));",
  },
  cpp: {
    int: "cout << answer << endl;",
    string: "cout << quote(answer) << endl;",
    bool: 'cout << (answer ? "true" : "false") << endl;',
    "int[]": "cout << printIntArray(answer) << endl;",
    "string[]": "cout << printStringArray(answer) << endl;",
  },
};

function paramList(language, spec) {
  return spec.params
    .map((param) => `${TYPE_NAMES[language][param.type]} ${param.name}`)
    .join(", ");
}

// Starter code shown in the editor. Only the function, nothing else.
function getStarterCode(language, spec) {
  const names = spec.params.map((param) => param.name).join(", ");

  if (language === "javascript") {
    return `function ${spec.functionName}(${names}) {\n  // your code here\n}\n`;
  }
  if (language === "python") {
    return `def ${spec.functionName}(${names}):\n    # your code here\n    pass\n`;
  }
  if (language === "java") {
    const returnType = TYPE_NAMES.java[spec.returnType];
    return (
      `class Solution {\n` +
      `  public ${returnType} ${spec.functionName}(${paramList("java", spec)}) {\n` +
      `    // your code here\n` +
      `    return ${DEFAULT_RETURN.java[spec.returnType]};\n` +
      `  }\n}\n`
    );
  }
  // cpp
  const returnType = TYPE_NAMES.cpp[spec.returnType];
  return (
    `${returnType} ${spec.functionName}(${paramList("cpp", spec)}) {\n` +
    `  // your code here\n` +
    `  return ${DEFAULT_RETURN.cpp[spec.returnType]};\n` +
    `}\n`
  );
}

// The loop at the heart of the generator: one reader line per param,
// then the function call, then one printer line.
function buildDriverBody(language, spec, callPrefix) {
  const lines = [];
  spec.params.forEach((param, i) => {
    // Java parts is a List (parts.get(i)), C++ parts is a vector (parts[i]).
    const part = language === "java" ? `parts.get(${i})` : `parts[${i}]`;
    lines.push("    " + READERS[language][param.type](`arg${i}`, part));
  });
  const args = spec.params.map((_, i) => `arg${i}`).join(", ");
  const returnType = TYPE_NAMES[language][spec.returnType];
  lines.push(`    ${returnType} answer = ${callPrefix}${spec.functionName}(${args});`);
  // Marker line first, then the answer (see header comment).
  lines.push(
    language === "java"
      ? '    System.out.print("__ANSWER__");'
      : '    cout << "__ANSWER__";'
  );
  lines.push("    " + PRINTERS[language][spec.returnType]);
  return lines.join("\n");
}

// Small JSON helpers the Java driver needs (parse input, print output).
const JAVA_HELPERS = `
  static java.util.List<String> splitTopLevel(String s) {
    java.util.List<String> parts = new java.util.ArrayList<>();
    int depth = 0;
    boolean inString = false;
    int start = 0;
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (inString) {
        if (c == '\\\\') i++;
        else if (c == '"') inString = false;
      } else if (c == '"') inString = true;
      else if (c == '[' || c == '{') depth++;
      else if (c == ']' || c == '}') depth--;
      else if (c == ',' && depth == 0) {
        parts.add(s.substring(start, i));
        start = i + 1;
      }
    }
    String last = s.substring(start).trim();
    if (!last.isEmpty()) parts.add(last);
    return parts;
  }

  static String unquote(String s) {
    s = s.trim();
    if (s.length() < 2) return "";
    StringBuilder out = new StringBuilder();
    for (int i = 1; i < s.length() - 1; i++) {
      char c = s.charAt(i);
      if (c == '\\\\' && i + 1 < s.length() - 1) {
        char next = s.charAt(++i);
        if (next == 'n') out.append('\\n');
        else if (next == 't') out.append('\\t');
        else if (next == 'r') out.append('\\r');
        else if (next == 'u') {
          out.append((char) Integer.parseInt(s.substring(i + 1, i + 5), 16));
          i += 4;
        } else out.append(next);
      } else out.append(c);
    }
    return out.toString();
  }

  static String quote(String s) {
    StringBuilder out = new StringBuilder("\\"");
    for (char c : s.toCharArray()) {
      if (c == '"' || c == '\\\\') out.append('\\\\');
      if (c == '\\n') out.append("\\\\n");
      else if (c == '\\t') out.append("\\\\t");
      else out.append(c);
    }
    return out.append("\\"").toString();
  }

  static int[] parseIntArray(String s) {
    s = s.trim();
    String inner = s.substring(1, s.length() - 1).trim();
    if (inner.isEmpty()) return new int[0];
    String[] pieces = inner.split(",");
    int[] result = new int[pieces.length];
    for (int i = 0; i < pieces.length; i++) result[i] = Integer.parseInt(pieces[i].trim());
    return result;
  }

  static String[] parseStringArray(String s) {
    s = s.trim();
    String inner = s.substring(1, s.length() - 1).trim();
    if (inner.isEmpty()) return new String[0];
    java.util.List<String> pieces = splitTopLevel(inner);
    String[] result = new String[pieces.size()];
    for (int i = 0; i < pieces.size(); i++) result[i] = unquote(pieces.get(i));
    return result;
  }

  static String printIntArray(int[] arr) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < arr.length; i++) {
      if (i > 0) out.append(",");
      out.append(arr[i]);
    }
    return out.append("]").toString();
  }

  static String printStringArray(String[] arr) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < arr.length; i++) {
      if (i > 0) out.append(",");
      out.append(quote(arr[i]));
    }
    return out.append("]").toString();
  }
`;

// Small JSON helpers the C++ driver needs.
const CPP_HELPERS = `
vector<string> splitTopLevel(const string& s) {
  vector<string> parts;
  int depth = 0;
  bool inString = false;
  int start = 0;
  for (int i = 0; i < (int)s.size(); i++) {
    char c = s[i];
    if (inString) {
      if (c == '\\\\') i++;
      else if (c == '"') inString = false;
    } else if (c == '"') inString = true;
    else if (c == '[' || c == '{') depth++;
    else if (c == ']' || c == '}') depth--;
    else if (c == ',' && depth == 0) {
      parts.push_back(s.substr(start, i - start));
      start = i + 1;
    }
  }
  string last = s.substr(start);
  if (last.find_first_not_of(" \\t\\n\\r") != string::npos) parts.push_back(last);
  return parts;
}

string trim(const string& s) {
  int a = s.find_first_not_of(" \\t\\n\\r");
  if (a == (int)string::npos) return "";
  int b = s.find_last_not_of(" \\t\\n\\r");
  return s.substr(a, b - a + 1);
}

string unquote(const string& raw) {
  string s = trim(raw);
  if (s.size() < 2) return "";
  string out;
  for (int i = 1; i < (int)s.size() - 1; i++) {
    char c = s[i];
    if (c == '\\\\' && i + 1 < (int)s.size() - 1) {
      char next = s[++i];
      if (next == 'n') out += '\\n';
      else if (next == 't') out += '\\t';
      else if (next == 'r') out += '\\r';
      else if (next == 'u') { out += (char)stoi(s.substr(i + 1, 4), nullptr, 16); i += 4; }
      else out += next;
    } else out += c;
  }
  return out;
}

string quote(const string& s) {
  string out = "\\"";
  for (char c : s) {
    if (c == '"' || c == '\\\\') out += '\\\\';
    if (c == '\\n') out += "\\\\n";
    else if (c == '\\t') out += "\\\\t";
    else out += c;
  }
  return out + "\\"";
}

vector<int> parseIntArray(const string& raw) {
  string s = trim(raw);
  string inner = trim(s.substr(1, s.size() - 2));
  vector<int> result;
  if (inner.empty()) return result;
  for (string piece : splitTopLevel(inner)) result.push_back(stoi(trim(piece)));
  return result;
}

vector<string> parseStringArray(const string& raw) {
  string s = trim(raw);
  string inner = trim(s.substr(1, s.size() - 2));
  vector<string> result;
  if (inner.empty()) return result;
  for (string piece : splitTopLevel(inner)) result.push_back(unquote(piece));
  return result;
}

string printIntArray(const vector<int>& arr) {
  string out = "[";
  for (int i = 0; i < (int)arr.size(); i++) {
    if (i > 0) out += ",";
    out += to_string(arr[i]);
  }
  return out + "]";
}

string printStringArray(const vector<string>& arr) {
  string out = "[";
  for (int i = 0; i < (int)arr.size(); i++) {
    if (i > 0) out += ",";
    out += quote(arr[i]);
  }
  return out + "]";
}
`;

// Full runnable program = user code + generated driver.
// The user never sees the driver.
function buildFullCode(language, spec, userCode) {
  if (language === "javascript") {
    return (
      userCode +
      `\nconst __args = JSON.parse(require("fs").readFileSync(0, "utf8"));\n` +
      `console.log("\\n__ANSWER__" + JSON.stringify(${spec.functionName}(...__args)));\n`
    );
  }

  if (language === "python") {
    return (
      userCode +
      `\nimport sys, json\n` +
      `__args = json.loads(sys.stdin.read())\n` +
      `print("\\n__ANSWER__" + json.dumps(${spec.functionName}(*__args)))\n`
    );
  }

  if (language === "java") {
    const body = buildDriverBody("java", spec, "new Solution().");
    return (
      `import java.util.*;\n\n` +
      userCode +
      `\nclass Main {\n` +
      JAVA_HELPERS +
      `\n  public static void main(String[] args) throws Exception {\n` +
      `    String input = new String(System.in.readAllBytes()).trim();\n` +
      `    String inner = input.substring(1, input.length() - 1);\n` +
      `    java.util.List<String> parts = splitTopLevel(inner);\n` +
      body +
      `\n  }\n}\n`
    );
  }

  // cpp: helpers first (user may use string/vector), then user code,
  // then main() with the generated driver body.
  const body = buildDriverBody("cpp", spec, "");
  return (
    `#include <bits/stdc++.h>\nusing namespace std;\n` +
    CPP_HELPERS +
    `\n` +
    userCode +
    `\nint main() {\n` +
    `    string input((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());\n` +
    `    input = trim(input);\n` +
    `    string inner = input.substr(1, input.size() - 2);\n` +
    `    vector<string> parts = splitTopLevel(inner);\n` +
    body +
    `\n    return 0;\n}\n`
  );
}

module.exports = { DSA_LANGUAGES, getStarterCode, buildFullCode };
